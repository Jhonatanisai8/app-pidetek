import type { proto } from '@whiskeysockets/baileys';
import { env } from '../../config/env.js';
import { createChildLogger } from '../../shared/logger.js';
import type {
  IWebhookForwarder,
  MessageContentType,
  MessageReceiptStatus,
  NormalizedMessage
} from './whatsapp.types.js';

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
  private readonly rawMessages = new Map<string, proto.IWebMessageInfo>();

  constructor(webhookForwarder: IWebhookForwarder = new HttpWebhookForwarder()) {
    this.webhookForwarder = webhookForwarder;
  }

  public getRecentMessages(sessionId: string): NormalizedMessage[] {
    return this.recentMessages.filter((m) => m.sessionId === sessionId);
  }

  public getRawMessage(messageId: string): proto.IWebMessageInfo | undefined {
    return this.rawMessages.get(messageId);
  }

  /**
   * Mapea el código numérico de estado de Baileys al estado estándar de recibo
   * 1 = PENDING, 2 = SERVER_ACK (1 check), 3 = DELIVERY_ACK (2 checks gris), 4/5 = READ/PLAYED (2 checks azul)
   */
  public mapStatus(s: number | undefined | null): MessageReceiptStatus {
    switch (s) {
      case 1:
        return 'PENDING';
      case 2:
        return 'SERVER_ACK';
      case 3:
        return 'DELIVERY_ACK';
      case 4:
        return 'READ';
      case 5:
        return 'PLAYED';
      default:
        return 'SERVER_ACK';
    }
  }

  /**
   * Records a locally sent outgoing message into history and forwards it to the webhook
   */
  public recordSentMessage(
    sessionId: string,
    to: string,
    text: string,
    messageId: string
  ): NormalizedMessage {
    const cleanTo = to.replace(/@.+$/, '');
    const normalized: NormalizedMessage = {
      id: messageId,
      sessionId,
      from: cleanTo,
      to: cleanTo,
      senderName: null,
      timestamp: new Date().toISOString(),
      fromMe: true,
      type: 'text',
      text,
      rawType: 'conversation',
      status: 'SERVER_ACK'
    };

    // Prevent duplicate recording
    const yaExiste = this.recentMessages.some((m) => m.id === messageId);
    if (!yaExiste) {
      this.recentMessages.unshift(normalized);
      if (this.recentMessages.length > 100) {
        this.recentMessages.pop();
      }
    }

    void this.webhookForwarder.forwardMessage(normalized).catch((err) => {
      logger.error({ error: err instanceof Error ? err.message : 'Unknown error', messageId }, 'Error forwarding sent message to webhook');
    });

    return normalized;
  }

  /**
   * Normalizes raw Baileys WAMessage into a clean structure
   */
  public normalizeMessage(sessionId: string, msg: proto.IWebMessageInfo): NormalizedMessage | null {
    const key = msg.key;
    if (!key || !key.id || !key.remoteJid) {
      return null;
    }

    // Unwrap wrapped messages (ephemeral, viewOnce, deviceSent, edited, etc.)
    let innerMessage = msg.message;
    if (innerMessage?.ephemeralMessage?.message) {
      innerMessage = innerMessage.ephemeralMessage.message;
    } else if (innerMessage?.viewOnceMessage?.message) {
      innerMessage = innerMessage.viewOnceMessage.message;
    } else if (innerMessage?.viewOnceMessageV2?.message) {
      innerMessage = innerMessage.viewOnceMessageV2.message;
    } else if (innerMessage?.viewOnceMessageV2Extension?.message) {
      innerMessage = innerMessage.viewOnceMessageV2Extension.message;
    } else if (innerMessage?.documentWithCaptionMessage?.message) {
      innerMessage = innerMessage.documentWithCaptionMessage.message;
    } else if (innerMessage?.deviceSentMessage?.message) {
      innerMessage = innerMessage.deviceSentMessage.message;
    } else if (innerMessage?.editedMessage?.message?.protocolMessage?.editedMessage) {
      innerMessage = innerMessage.editedMessage.message.protocolMessage.editedMessage;
    }

    if (!innerMessage) {
      return null;
    }

    const content = this.extractContent(innerMessage);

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

    let status: MessageReceiptStatus = 'SERVER_ACK';
    if (msg.status !== undefined && msg.status !== null) {
      status = this.mapStatus(msg.status as number);
    } else if (key.fromMe) {
      status = 'SERVER_ACK';
    } else {
      status = 'READ';
    }

    return {
      id: key.id,
      sessionId,
      from: cleanFrom,
      to: key.fromMe ? cleanFrom : sessionId,
      senderName: key.fromMe ? null : (msg.pushName ?? null),
      timestamp: new Date(timestampMs).toISOString(),
      fromMe: Boolean(key.fromMe),
      type: content.type,
      text: content.text,
      rawType: content.rawType,
      status,
      thumbnailUrl: content.thumbnailUrl ?? null,
      mediaDuration: content.mediaDuration ?? null,
      mimetype: content.mimetype ?? null,
      fileName: content.fileName ?? null
    };
  }

  private extractContent(message: proto.IMessage): {
    type: MessageContentType;
    text: string | null;
    rawType: string;
    thumbnailUrl?: string | null;
    mediaDuration?: number | null;
    mimetype?: string | null;
    fileName?: string | null;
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
      let thumbnailUrl: string | null = null;
      if (message.imageMessage.jpegThumbnail) {
        thumbnailUrl = `data:image/jpeg;base64,${Buffer.from(message.imageMessage.jpegThumbnail).toString('base64')}`;
      }
      return {
        type: 'image',
        text: message.imageMessage.caption ?? null,
        rawType: 'imageMessage',
        thumbnailUrl,
        mimetype: message.imageMessage.mimetype ?? 'image/jpeg'
      };
    }
    if (message.videoMessage) {
      let thumbnailUrl: string | null = null;
      if (message.videoMessage.jpegThumbnail) {
        thumbnailUrl = `data:image/jpeg;base64,${Buffer.from(message.videoMessage.jpegThumbnail).toString('base64')}`;
      }
      return {
        type: 'video',
        text: message.videoMessage.caption ?? null,
        rawType: 'videoMessage',
        thumbnailUrl,
        mediaDuration: message.videoMessage.seconds ?? null,
        mimetype: message.videoMessage.mimetype ?? 'video/mp4'
      };
    }
    if (message.audioMessage) {
      return {
        type: 'audio',
        text: null,
        rawType: 'audioMessage',
        mediaDuration: message.audioMessage.seconds ?? null,
        mimetype: message.audioMessage.mimetype ?? 'audio/ogg'
      };
    }
    if (message.documentMessage) {
      return {
        type: 'document',
        text: message.documentMessage.fileName ?? message.documentMessage.caption ?? null,
        rawType: 'documentMessage',
        fileName: message.documentMessage.fileName ?? null,
        mimetype: message.documentMessage.mimetype ?? 'application/octet-stream'
      };
    }
    if (message.stickerMessage) {
      let thumbnailUrl: string | null = null;
      if (message.stickerMessage.pngThumbnail) {
        thumbnailUrl = `data:image/png;base64,${Buffer.from(message.stickerMessage.pngThumbnail).toString('base64')}`;
      }
      return {
        type: 'sticker',
        text: null,
        rawType: 'stickerMessage',
        thumbnailUrl,
        mimetype: message.stickerMessage.mimetype ?? 'image/webp'
      };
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
    // Process both real-time notify and appended messages (synced / sent from other devices)
    if (upsert.type !== 'notify' && upsert.type !== 'append') {
      return [];
    }

    const count = upsert.messages?.length || 0;
    if (count > 0) {
      logger.info(
        { sessionId, upsertType: upsert.type, count },
        'Received messages.upsert from WhatsApp'
      );
    }

    const processedMessages: NormalizedMessage[] = [];

    for (const rawMessage of upsert.messages) {
      // Ignore channels, newsletters and status broadcasts
      const remoteJid = rawMessage.key?.remoteJid || '';
      if (
        remoteJid.endsWith('@newsletter') ||
        remoteJid.endsWith('@broadcast') ||
        remoteJid === 'status@broadcast'
      ) {
        continue;
      }

      // Check deduplication
      const messageId = rawMessage.key?.id;
      if (!messageId || this.deduplicator.isDuplicate(messageId)) {
        continue;
      }

      // Guardar mensaje original en memoria para descargas posteriores de archivos o medios
      this.rawMessages.set(messageId, rawMessage);
      if (this.rawMessages.size > 200) {
        const oldestId = this.rawMessages.keys().next().value;
        if (oldestId) this.rawMessages.delete(oldestId);
      }

      const normalized = this.normalizeMessage(sessionId, rawMessage);
      if (!normalized) {
        if (rawMessage.messageStubType) {
          logger.warn(
            { sessionId, messageId, from: remoteJid, stubType: rawMessage.messageStubType },
            'WhatsApp message arrived with stub type (waiting for decryption or retry)'
          );
        }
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

  /**
   * Processes messages.update event from Baileys (e.g. status receipts, decryption or placeholder resend)
   */
  public async handleMessagesUpdate(
    sessionId: string,
    updates: Array<{ key: proto.IMessageKey; update: Partial<proto.IWebMessageInfo> }>
  ): Promise<NormalizedMessage[]> {
    const processedMessages: NormalizedMessage[] = [];

    for (const item of updates) {
      const messageId = item.key?.id;
      if (!messageId) continue;

      // 1. Manejar actualización de estado / visto (recibos: SERVER_ACK, DELIVERY_ACK, READ, PLAYED)
      if (item.update && item.update.status !== undefined && item.update.status !== null) {
        const newStatus = this.mapStatus(item.update.status as number);
        const existing = this.recentMessages.find((m) => m.id === messageId);
        if (existing) {
          existing.status = newStatus;
          logger.info(
            { sessionId, messageId, status: newStatus },
            'WhatsApp message receipt status updated'
          );
          processedMessages.push(existing);
          void this.webhookForwarder.forwardMessage(existing).catch(() => {});
        }
      }

      // 2. Manejar mensajes descifrados o reeditados que contienen contenido
      if (!item.update || !item.update.message) {
        continue;
      }

      const remoteJid = item.key?.remoteJid || '';
      if (
        remoteJid.endsWith('@newsletter') ||
        remoteJid.endsWith('@broadcast') ||
        remoteJid === 'status@broadcast'
      ) {
        continue;
      }

      const fullMsg: proto.IWebMessageInfo = {
        key: item.key,
        message: item.update.message,
        messageTimestamp: item.update.messageTimestamp
      };

      const normalized = this.normalizeMessage(sessionId, fullMsg);
      if (!normalized) {
        continue;
      }

      logger.info(
        { sessionId, messageId: normalized.id, from: normalized.from },
        'Message updated and decrypted from WhatsApp retry'
      );

      const existingIdx = this.recentMessages.findIndex((m) => m.id === normalized.id);
      if (existingIdx >= 0) {
        this.recentMessages[existingIdx] = normalized;
      } else {
        this.recentMessages.unshift(normalized);
        if (this.recentMessages.length > 100) {
          this.recentMessages.pop();
        }
      }

      processedMessages.push(normalized);

      void this.webhookForwarder.forwardMessage(normalized).catch((err) => {
        logger.error(
          { error: err instanceof Error ? err.message : 'Unknown error', messageId: normalized.id },
          'Error dispatching webhook notification for updated message'
        );
      });
    }

    return processedMessages;
  }

  /**
   * Maneja el evento message-receipt.update para grupos o recibos directos de usuarios
   */
  public handleMessageReceiptsUpdate(
    sessionId: string,
    receipts: Array<{ key: proto.IMessageKey; receipt: proto.IUserReceipt }>
  ): void {
    for (const item of receipts) {
      const messageId = item.key?.id;
      if (!messageId) continue;

      const existing = this.recentMessages.find((m) => m.id === messageId);
      if (existing) {
        if (item.receipt.readTimestamp) {
          existing.status = 'READ';
        } else if (item.receipt.receiptTimestamp && existing.status !== 'READ') {
          existing.status = 'DELIVERY_ACK';
        }

        logger.info(
          { sessionId, messageId, status: existing.status },
          'Message receipt updated from user timestamp'
        );
        void this.webhookForwarder.forwardMessage(existing).catch(() => {});
      }
    }
  }
}
