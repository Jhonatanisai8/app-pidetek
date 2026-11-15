import type { proto } from '@whiskeysockets/baileys';
import { env } from '../../config/env.js';
import { createChildLogger } from '../../shared/logger.js';
import type { IWebhookForwarder, MessageContentType, NormalizedMessage } from './whatsapp.types.js';

const logger = createChildLogger('MessageHandler');

/**
 * Basic in-memory TTL cache to deduplicate recently received message IDs
 */
class MessageDeduplicator {
  private readonly seenMessages = new Map<string, number>();
  private readonly ttlMs: number;
  private readonly maxCapacity: number;

  constructor(ttlMs = 10 * 60 * 1000, maxCapacity = 2000) {
    this.ttlMs = ttlMs;
    this.maxCapacity = maxCapacity;
  }

  public isDuplicate(messageId: string): boolean {
    const now = Date.now();
    this.cleanExpired(now);

    if (this.seenMessages.has(messageId)) {
      return true;
    }

    if (this.seenMessages.size >= this.maxCapacity) {
      // Evict oldest entry
      const oldestKey = this.seenMessages.keys().next().value;
      if (oldestKey) {
        this.seenMessages.delete(oldestKey);
      }
    }

    this.seenMessages.set(messageId, now + this.ttlMs);
    return false;
  }

  private cleanExpired(now: number): void {
    for (const [key, expiresAt] of this.seenMessages.entries()) {
      if (expiresAt <= now) {
        this.seenMessages.delete(key);
      } else {
        break; // Map preserves insertion order
      }
    }
  }

  public clear(): void {
    this.seenMessages.clear();
  }
}

/**
 * Default Webhook Forwarder
 * If WEBHOOK_URL is configured, dispatches an authenticated HTTP POST request to the Java backend.
 */
export class HttpWebhookForwarder implements IWebhookForwarder {
  private readonly webhookUrl?: string;
  private readonly webhookSecret?: string;

  constructor(webhookUrl = env.WEBHOOK_URL, webhookSecret = env.WEBHOOK_SECRET) {
    this.webhookUrl = webhookUrl && webhookUrl.trim().length > 0 ? webhookUrl : undefined;
    this.webhookSecret = webhookSecret;
  }

  public async forwardMessage(message: NormalizedMessage): Promise<void> {
    if (!this.webhookUrl) {
      logger.debug(
        { messageId: message.id, sessionId: message.sessionId, type: message.type },
        'No WEBHOOK_URL configured. Message processed and logged locally.'
      );
      return;
    }

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };

      if (this.webhookSecret) {
        headers['X-Webhook-Secret'] = this.webhookSecret;
      }

      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(message),
        signal: AbortSignal.timeout(5000)
      });

      if (!response.ok) {
        logger.warn(
          {
            status: response.status,
            messageId: message.id,
            sessionId: message.sessionId
          },
          'Webhook endpoint returned non-2xx response'
        );
      } else {
        logger.debug(
          { messageId: message.id, sessionId: message.sessionId },
          'Message successfully forwarded to webhook'
        );
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      logger.error(
        { error: msg, messageId: message.id, sessionId: message.sessionId },
        'Failed to forward message to webhook'
      );
    }
  }
}

/**
 * MessageHandler
 * Normalizes incoming Baileys messages, deduplicates them, and dispatches them to webhooks
 */
export class MessageHandler {
  private readonly deduplicator = new MessageDeduplicator();
  private readonly webhookForwarder: IWebhookForwarder;
  private readonly recentMessages: NormalizedMessage[] = [];

  constructor(webhookForwarder: IWebhookForwarder = new HttpWebhookForwarder()) {
    this.webhookForwarder = webhookForwarder;
  }

  public getRecentMessages(sessionId: string): NormalizedMessage[] {
    return this.recentMessages.filter((m) => m.sessionId === sessionId);
  }

  /**
   * Normalizes raw Baileys WAMessage into a clean structure
   */
  public normalizeMessage(sessionId: string, msg: proto.IWebMessageInfo): NormalizedMessage | null {
    const key = msg.key;
    if (!key || !key.id || !key.remoteJid) {
      return null;
    }

    // Unwrap wrapped messages (ephemeral, viewOnce)
    let innerMessage = msg.message;
    if (innerMessage?.ephemeralMessage?.message) {
      innerMessage = innerMessage.ephemeralMessage.message;
    } else if (innerMessage?.viewOnceMessage?.message) {
      innerMessage = innerMessage.viewOnceMessage.message;
    } else if (innerMessage?.viewOnceMessageV2?.message) {
      innerMessage = innerMessage.viewOnceMessageV2.message;
    }

    if (!innerMessage) {
      return null;
    }

    const { type, text, rawType } = this.extractContent(innerMessage);

    // Parse timestamp (Baileys provides seconds as number or Long)
    let timestampMs = Date.now();
    if (msg.messageTimestamp) {
      const tsVal =
        typeof msg.messageTimestamp === 'number'
          ? msg.messageTimestamp
          : Number(msg.messageTimestamp);
      if (!isNaN(tsVal) && tsVal > 0) {
        timestampMs = tsVal * 1000;
      }
    }

    const fromJid = key.remoteJid;
    const cleanFrom = fromJid.replace(/@s\.whatsapp\.net$/, '').replace(/@g\.us$/, '');

    return {
      id: key.id,
      sessionId,
      from: cleanFrom,
      to: key.fromMe ? cleanFrom : sessionId,
      senderName: msg.pushName ?? null,
      timestamp: new Date(timestampMs).toISOString(),
      fromMe: Boolean(key.fromMe),
      type,
      text,
      rawType
    };
  }

  private extractContent(message: proto.IMessage): {
    type: MessageContentType;
    text: string | null;
    rawType: string;
  } {
    if (message.conversation) {
      return { type: 'text', text: message.conversation, rawType: 'conversation' };
    }
    if (message.extendedTextMessage?.text) {
      return {
        type: 'text',
        text: message.extendedTextMessage.text,
        rawType: 'extendedTextMessage'
      };
    }
    if (message.imageMessage) {
      return {
        type: 'image',
        text: message.imageMessage.caption ?? null,
        rawType: 'imageMessage'
      };
    }
    if (message.videoMessage) {
      return {
        type: 'video',
        text: message.videoMessage.caption ?? null,
        rawType: 'videoMessage'
      };
    }
    if (message.audioMessage) {
      return { type: 'audio', text: null, rawType: 'audioMessage' };
    }
    if (message.documentMessage) {
      return {
        type: 'document',
        text: message.documentMessage.fileName ?? message.documentMessage.caption ?? null,
        rawType: 'documentMessage'
      };
    }
    if (message.stickerMessage) {
      return { type: 'sticker', text: null, rawType: 'stickerMessage' };
    }
    if (message.locationMessage) {
      const lat = message.locationMessage.degreesLatitude;
      const lng = message.locationMessage.degreesLongitude;
      return {
        type: 'location',
        text: lat && lng ? `${lat},${lng}` : null,
        rawType: 'locationMessage'
      };
    }
    if (message.contactMessage) {
      return {
        type: 'contact',
        text: message.contactMessage.displayName ?? null,
        rawType: 'contactMessage'
      };
    }

    // Other / unhandled types
    const rawKeys = Object.keys(message);
    const rawType = rawKeys.length > 0 ? rawKeys[0]! : 'unknown';
    return { type: 'unknown', text: null, rawType };
  }

  /**
   * Processes the messages.upsert event from Baileys
   */
  public async handleMessagesUpsert(
    sessionId: string,
    upsert: { messages: proto.IWebMessageInfo[]; type: string }
  ): Promise<NormalizedMessage[]> {
    // Only process real-time notifications, skip initial history sync batch notifications
    if (upsert.type !== 'notify') {
      return [];
    }

    const processedMessages: NormalizedMessage[] = [];

    for (const rawMessage of upsert.messages) {
      // Ignore messages sent by ourselves
      if (rawMessage.key?.fromMe) {
        continue;
      }

      // Check deduplication
      const messageId = rawMessage.key?.id;
      if (!messageId || this.deduplicator.isDuplicate(messageId)) {
        continue;
      }

      const normalized = this.normalizeMessage(sessionId, rawMessage);
      if (!normalized) {
        continue;
      }

      // Safe metadata logging: do NOT log full message bodies or sensitive personal data
      logger.info(
        {
          sessionId,
          messageId: normalized.id,
          from: normalized.from,
          type: normalized.type,
          hasText: normalized.text !== null
        },
        'Incoming WhatsApp message processed'
      );

      processedMessages.push(normalized);

      // Save to in-memory recent messages buffer (max 100)
      this.recentMessages.unshift(normalized);
      if (this.recentMessages.length > 100) {
        this.recentMessages.pop();
      }

      // Asynchronously forward to webhook
      void this.webhookForwarder.forwardMessage(normalized).catch((err) => {
        logger.error(
          { error: err instanceof Error ? err.message : 'Unknown error', messageId: normalized.id },
          'Error dispatching webhook notification'
        );
      });
    }

    return processedMessages;
  }
}
