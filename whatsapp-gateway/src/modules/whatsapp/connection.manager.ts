import makeWASocket, {
  DisconnectReason,
  Browsers,
  downloadMediaMessage,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  type UserFacingSocketConfig,
  type WASocket,
  type ConnectionState
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import qrcode from 'qrcode';
import pino from 'pino';
import { createChildLogger } from '../../shared/logger.js';
import {
  InvalidSessionIdError,
  QrExpiredError,
  QrNotAvailableError,
  SessionAlreadyConnectedError,
  SessionNotConnectedError
} from './whatsapp.errors.js';
import { MessageHandler } from './message.handler.js';
import type {
  ISessionRepository,
  SafeSessionStatusResponse,
  SendMessageResponse,
  WhatsAppConnectionState,
  WhatsAppSessionInfo
} from './whatsapp.types.js';

const logger = createChildLogger('ConnectionManager');

export type SocketFactory = (config: UserFacingSocketConfig) => WASocket;

export class ConnectionManager {
  private readonly sessionRepository: ISessionRepository;
  private readonly messageHandler: MessageHandler;
  private readonly socketFactory: SocketFactory;

  // Active sockets per sessionId
  private readonly activeSockets = new Map<string, WASocket>();

  // In-memory session state metadata
  private readonly sessions = new Map<string, WhatsAppSessionInfo>();

  // Lock to avoid concurrent socket creation for the same sessionId
  private readonly inFlightConnections = new Map<string, Promise<WhatsAppSessionInfo>>();

  // Tracks if disconnection was explicitly requested by user to prevent unwanted auto-reconnects
  private readonly intentionalDisconnects = new Set<string>();

  // Timer references for reconnection backoff
  private readonly reconnectTimers = new Map<string, NodeJS.Timeout>();

  // In-memory cache for downloaded high-resolution media
  private readonly mediaCache = new Map<string, { buffer: Buffer; mimetype: string }>();

  private static readonly MAX_RECONNECT_ATTEMPTS = 5;
  private static readonly QR_VALIDITY_MS = 60 * 1000;

  constructor(
    sessionRepository: ISessionRepository,
    messageHandler: MessageHandler = new MessageHandler(),
    socketFactory: SocketFactory = (config) => makeWASocket(config)
  ) {
    this.sessionRepository = sessionRepository;
    this.messageHandler = messageHandler;
    this.socketFactory = socketFactory;
  }

  /**
   * Initializes connection for a given session
   */
  public connect(sessionId: string): Promise<WhatsAppSessionInfo> {
    const safeId = this.sanitizeId(sessionId);

    // If there is already a connection in flight, return the exact same pending promise
    const pending = this.inFlightConnections.get(safeId);
    if (pending) {
      logger.debug({ sessionId: safeId }, 'Connection request already in-flight, reusing promise');
      return pending;
    }

    const currentSession = this.sessions.get(safeId);
    if (currentSession?.status === 'CONNECTED') {
      logger.info({ sessionId: safeId }, 'Session is already connected');
      return Promise.reject(new SessionAlreadyConnectedError(safeId));
    }

    const connectPromise = this.executeConnect(safeId).finally(() => {
      this.inFlightConnections.delete(safeId);
    });
    this.inFlightConnections.set(safeId, connectPromise);

    return connectPromise;
  }

  private async executeConnect(sessionId: string): Promise<WhatsAppSessionInfo> {
    this.intentionalDisconnects.delete(sessionId);
    this.clearReconnectTimer(sessionId);

    // Get or initialize session state
    const session = this.getOrInitSession(sessionId);
    session.reconnectAttempts = 0;
    session.lastError = null;
    this.updateSessionStatus(session, 'CONNECTING');

    // Clean up any existing socket before creating a new one
    await this.closeSocket(sessionId);

    try {
      const { state, saveCreds } = await this.sessionRepository.getAuthState(sessionId);

      // Baileys logger with warn level to diagnose crypto and connection issues without leaking secrets
      const baileysLogger = pino({ level: 'warn' });

      // Fetch latest WhatsApp Web version to ensure compatibility during handshake
      const { version } = await fetchLatestBaileysVersion().catch(() => ({
        version: undefined
      }));

      const retryMap = new Map<string, any>();
      const msgRetryCounterCache = {
        get: <T>(key: string): T | undefined => retryMap.get(key) as T | undefined,
        set: <T>(key: string, value: T): void => { retryMap.set(key, value); },
        del: (key: string): void => { retryMap.delete(key); },
        flushAll: (): void => { retryMap.clear(); }
      };

      const sock = this.socketFactory({
        version,
        auth: {
          creds: state.creds,
          keys: makeCacheableSignalKeyStore(state.keys, baileysLogger)
        },
        logger: baileysLogger,
        printQRInTerminal: false,
        browser: Browsers.macOS('Desktop'),
        syncFullHistory: false,
        msgRetryCounterCache,
        connectTimeoutMs: 60000,
        keepAliveIntervalMs: 25000,
        defaultQueryTimeoutMs: 60000,
        getMessage: async () => undefined,
        shouldIgnoreJid: (jid?: string) => {
          if (!jid || typeof jid !== 'string') return false;
          return (
            jid.endsWith('@newsletter') ||
            jid.endsWith('@broadcast') ||
            jid === 'status@broadcast'
          );
        }
      });

      this.activeSockets.set(sessionId, sock);

      // Listen for credential updates
      sock.ev.on('creds.update', async () => {
        try {
          await saveCreds();
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Unknown error';
          logger.error({ sessionId, error: msg }, 'Failed to persist updated credentials');
        }
      });

      // Listen for connection state and QR updates
      sock.ev.on('connection.update', (update) => {
        void this.handleConnectionUpdate(sessionId, update);
      });

      // Listen for incoming messages
      sock.ev.on('messages.upsert', (upsert) => {
        void this.messageHandler.handleMessagesUpsert(sessionId, upsert);
      });

      // Listen for updated / decrypted messages after retry or receipt updates
      sock.ev.on('messages.update', (updates) => {
        void this.messageHandler.handleMessagesUpdate(sessionId, updates);
      });

      // Listen for participant receipt updates
      sock.ev.on('message-receipt.update', (receipts) => {
        this.messageHandler.handleMessageReceiptsUpdate(sessionId, receipts);
      });

      logger.info({ sessionId }, 'Baileys socket created successfully');
      return session;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      this.updateSessionStatus(session, 'ERROR', errorMsg);
      logger.error({ sessionId, error: errorMsg }, 'Failed to initialize Baileys socket');
      throw error;
    }
  }

  /**
   * Handles Baileys connection.update event
   */
  private async handleConnectionUpdate(
    sessionId: string,
    update: Partial<ConnectionState>
  ): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    const { connection, lastDisconnect, qr } = update;

    // Handle QR code generation
    if (qr) {
      session.qrCode = qr;
      session.qrExpiresAt = new Date(Date.now() + ConnectionManager.QR_VALIDITY_MS);
      this.updateSessionStatus(session, 'QR_REQUIRED');

      try {
        const qrDataUrl = await qrcode.toDataURL(qr, { margin: 2, scale: 6 });
        session.qrCodeDataUrl = qrDataUrl;
        logger.info({ sessionId }, 'New WhatsApp QR code generated');
      } catch (err) {
        logger.error({ sessionId, error: err }, 'Failed to generate QR data URL');
      }
    }

    // Handle connection open
    if (connection === 'open') {
      const sock = this.activeSockets.get(sessionId);
      const rawUser = sock?.user;
      const phone = rawUser?.id ? rawUser.id.split(':')[0]!.replace(/@.+$/, '') : null;

      session.qrCode = null;
      session.qrCodeDataUrl = null;
      session.qrExpiresAt = null;
      session.connectedAt = new Date();
      session.phoneNumber = phone;
      session.name = rawUser?.name ?? null;
      session.reconnectAttempts = 0;
      this.updateSessionStatus(session, 'CONNECTED');

      logger.info(
        { sessionId, phone: phone ? `+${phone}` : 'unknown' },
        'WhatsApp connection opened successfully'
      );
    }

    // Handle connection closed
    if (connection === 'close') {
      const statusCode = (lastDisconnect?.error as Boom)?.output?.statusCode;
      const errorMsg = lastDisconnect?.error instanceof Error ? lastDisconnect.error.message : '';

      logger.info(
        {
          sessionId,
          statusCode,
          intentional: this.intentionalDisconnects.has(sessionId),
          error: errorMsg
        },
        'WhatsApp connection closed'
      );

      this.activeSockets.delete(sessionId);
      session.qrCode = null;
      session.qrCodeDataUrl = null;
      session.qrExpiresAt = null;

      // Case 1: Explicit manual disconnect by user
      if (this.intentionalDisconnects.has(sessionId)) {
        this.updateSessionStatus(session, 'DISCONNECTED');
        this.intentionalDisconnects.delete(sessionId);
        return;
      }

      // Case 2: Session logged out by device/WhatsApp
      if (statusCode === DisconnectReason.loggedOut) {
        this.updateSessionStatus(session, 'LOGGED_OUT');
        try {
          await this.sessionRepository.removeCredentials(sessionId);
        } catch (err) {
          logger.warn({ sessionId, error: err }, 'Failed to remove credentials after logout');
        }
        return;
      }

      // Case 2.1: If never connected yet, connection close indicates QR code timeout
      if (!session.connectedAt) {
        this.updateSessionStatus(session, 'LOGGED_OUT');
        session.reconnectAttempts = 0;
        logger.info({ sessionId }, 'QR code scan window expired without scanning');
        return;
      }

      // Case 3: Reconnection needed after network drop or server restart
      if (session.reconnectAttempts < ConnectionManager.MAX_RECONNECT_ATTEMPTS) {
        session.reconnectAttempts += 1;
        this.updateSessionStatus(session, 'RECONNECTING');

        const delay = Math.min(1000 * Math.pow(2, session.reconnectAttempts), 30000);
        logger.info(
          { sessionId, attempt: session.reconnectAttempts, delayMs: delay },
          'Scheduling automatic reconnection'
        );

        const timer = setTimeout(() => {
          void this.connect(sessionId).catch((err) => {
            logger.warn({ sessionId, error: err }, 'Automatic reconnection attempt failed');
          });
        }, delay);

        this.reconnectTimers.set(sessionId, timer);
      } else {
        this.updateSessionStatus(
          session,
          'ERROR',
          `Maximum reconnection attempts (${ConnectionManager.MAX_RECONNECT_ATTEMPTS}) exceeded`
        );
      }
    }
  }

  /**
   * Temporarily disconnects the socket without deleting credentials
   */
  public async disconnect(sessionId: string): Promise<SafeSessionStatusResponse> {
    const safeId = this.sanitizeId(sessionId);
    const session = this.getOrInitSession(safeId);

    this.clearReconnectTimer(safeId);
    this.intentionalDisconnects.add(safeId);

    await this.closeSocket(safeId);

    session.qrCode = null;
    session.qrCodeDataUrl = null;
    session.qrExpiresAt = null;
    this.updateSessionStatus(session, 'DISCONNECTED');

    logger.info({ sessionId: safeId }, 'Session temporarily disconnected by request');
    return this.toSafeResponse(session);
  }

  /**
   * Closes connection and deletes all persisted credentials permanently
   */
  public async logout(sessionId: string): Promise<SafeSessionStatusResponse> {
    const safeId = this.sanitizeId(sessionId);
    const session = this.getOrInitSession(safeId);

    this.clearReconnectTimer(safeId);
    this.intentionalDisconnects.add(safeId);

    const sock = this.activeSockets.get(safeId);
    if (sock) {
      try {
        await sock.logout();
      } catch {
        // Socket might already be closed
      }
      await this.closeSocket(safeId);
    }

    try {
      await this.sessionRepository.removeCredentials(safeId);
    } catch (err) {
      logger.warn(
        { sessionId: safeId, error: err },
        'Failed to remove session folder during logout'
      );
    }

    session.qrCode = null;
    session.qrCodeDataUrl = null;
    session.qrExpiresAt = null;
    session.connectedAt = null;
    session.phoneNumber = null;
    session.name = null;
    session.reconnectAttempts = 0;
    this.updateSessionStatus(session, 'LOGGED_OUT');

    logger.info({ sessionId: safeId }, 'Session logged out and credentials removed');
    return this.toSafeResponse(session);
  }

  /**
   * Returns current safe status of session
   */
  public getStatus(sessionId: string): SafeSessionStatusResponse {
    const safeId = this.sanitizeId(sessionId);
    const session = this.getOrInitSession(safeId);
    return this.toSafeResponse(session);
  }

  /**
   * Retrieves active QR code for session
   */
  public async getQr(
    sessionId: string
  ): Promise<{ qr: string; qrDataUrl: string; expiresAt: Date }> {
    const safeId = this.sanitizeId(sessionId);
    const session = this.sessions.get(safeId);

    if (!session || !session.qrCode || !session.qrExpiresAt) {
      throw new QrNotAvailableError(
        safeId,
        session?.status === 'CONNECTED'
          ? 'Session is already connected'
          : 'QR has not been generated yet. Please initiate connection first.'
      );
    }

    if (session.qrExpiresAt.getTime() <= Date.now()) {
      throw new QrExpiredError(safeId);
    }

    if (!session.qrCodeDataUrl) {
      session.qrCodeDataUrl = await qrcode.toDataURL(session.qrCode, { margin: 2, scale: 6 });
    }

    return {
      qr: session.qrCode,
      qrDataUrl: session.qrCodeDataUrl,
      expiresAt: session.qrExpiresAt
    };
  }

  /**
   * Retrieves recent normalized messages for a session
   */
  public getMessages(sessionId: string) {
    const safeId = this.sanitizeId(sessionId);
    return this.messageHandler.getRecentMessages(safeId);
  }

  /**
   * Sends an outgoing text message to a WhatsApp user or group
   */
  public async sendTextMessage(
    sessionId: string,
    to: string,
    text: string,
    imageUrl?: string
  ): Promise<SendMessageResponse> {
    const safeId = this.sanitizeId(sessionId);
    const session = this.sessions.get(safeId);

    if (!session || session.status !== 'CONNECTED') {
      throw new SessionNotConnectedError(safeId);
    }

    const sock = this.activeSockets.get(safeId);
    if (!sock) {
      throw new SessionNotConnectedError(safeId);
    }

    let jid = to.trim();
    if (!jid.includes('@')) {
      const cleanDigits = jid.replace(/\D/g, '');
      jid = `${cleanDigits}@s.whatsapp.net`;
    }

    logger.info({ sessionId: safeId, to: jid, hasImage: Boolean(imageUrl) }, 'Dispatching outgoing message');

    const payload = imageUrl
      ? { image: { url: imageUrl }, caption: text }
      : { text };
    const result = await sock.sendMessage(jid, payload);
    const messageId = result?.key?.id ?? `sent-${Date.now()}`;

    // Record and forward outgoing message so it syncs immediately with webhooks and chat lists
    this.messageHandler.recordSentMessage(safeId, jid, text, messageId);

    // Auto-mark chat as read in WhatsApp
    void this.markChatAsRead(safeId, jid).catch(() => {});

    return {
      success: true,
      messageId,
      to: jid,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Marks messages as read in WhatsApp via Baileys sock.readMessages
   */
  public async markChatAsRead(
    sessionId: string,
    targetChat: string,
    messageIds?: string[]
  ): Promise<{ success: boolean; count: number }> {
    const safeId = this.sanitizeId(sessionId);
    const sock = this.activeSockets.get(safeId);
    if (!sock) {
      return { success: false, count: 0 };
    }

    let remoteJid = targetChat.trim();
    if (!remoteJid.includes('@')) {
      const cleanDigits = remoteJid.replace(/\D/g, '');
      remoteJid = `${cleanDigits}@s.whatsapp.net`;
    }

    const keys: Array<{ remoteJid: string; id: string; fromMe?: boolean }> = [];

    if (messageIds && messageIds.length > 0) {
      for (const id of messageIds) {
        keys.push({
          remoteJid,
          id,
          fromMe: false
        });
      }
    } else {
      // Find all incoming messages from this contact in recentMessages
      const recent = this.messageHandler.getRecentMessages(safeId);
      const incoming = recent.filter(
        (m) => !m.fromMe && (remoteJid.includes(m.from) || m.from.includes(remoteJid.replace(/@.+$/, '')))
      );
      for (const m of incoming) {
        keys.push({
          remoteJid,
          id: m.id,
          fromMe: false
        });
      }
    }

    if (keys.length > 0) {
      try {
        await sock.readMessages(keys);
        logger.info({ sessionId: safeId, remoteJid, count: keys.length }, 'Marked messages as read in WhatsApp');
        return { success: true, count: keys.length };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unknown error';
        logger.warn({ sessionId: safeId, error: msg }, 'Failed to mark messages as read');
        return { success: false, count: 0 };
      }
    }

    return { success: true, count: 0 };
  }

  /**
   * Fetches the profile picture URL of a contact using Baileys profilePictureUrl
   */
  public async getProfilePictureUrl(
    sessionId: string,
    targetJid: string
  ): Promise<{ profilePictureUrl: string | null }> {
    const safeId = this.sanitizeId(sessionId);
    const sock = this.activeSockets.get(safeId);
    if (!sock) {
      return { profilePictureUrl: null };
    }

    let remoteJid = targetJid.trim();
    if (!remoteJid.includes('@')) {
      const cleanDigits = remoteJid.replace(/\D/g, '');
      remoteJid = `${cleanDigits}@s.whatsapp.net`;
    }

    try {
      const url = await sock.profilePictureUrl(remoteJid, 'preview').catch(async () => {
        return await sock.profilePictureUrl(remoteJid, 'image').catch(() => null);
      });
      return { profilePictureUrl: url || null };
    } catch {
      return { profilePictureUrl: null };
    }
  }

  /**
   * Downloads binary media (video, audio, image, document) using Baileys downloadMediaMessage
   */
  public async downloadMedia(
    sessionId: string,
    messageId: string
  ): Promise<{ buffer: Buffer; mimetype: string } | null> {
    const cached = this.mediaCache.get(messageId);
    if (cached) {
      return cached;
    }

    const safeId = this.sanitizeId(sessionId);
    const sock = this.activeSockets.get(safeId);
    if (!sock) {
      return null;
    }

    const rawMessage = this.messageHandler.getRawMessage(messageId);
    if (!rawMessage || !rawMessage.message) {
      return null;
    }

    try {
      const buffer = await downloadMediaMessage(
        rawMessage,
        'buffer',
        {},
        {
          logger: logger as any,
          reuploadRequest: sock.updateMediaMessage
        }
      );

      const recent = this.messageHandler.getRecentMessages(safeId);
      const normalized = recent.find((m) => m.id === messageId);
      const mimetype = normalized?.mimetype || 'application/octet-stream';

      const result = { buffer: buffer as Buffer, mimetype };
      this.mediaCache.set(messageId, result);
      if (this.mediaCache.size > 100) {
        const oldestKey = this.mediaCache.keys().next().value;
        if (oldestKey) this.mediaCache.delete(oldestKey);
      }

      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      logger.error({ sessionId: safeId, messageId, error: msg }, 'Failed to download media message');
      return null;
    }
  }

  /**
   * Helper to safely close and remove an active socket
   */
  private async closeSocket(sessionId: string): Promise<void> {
    const sock = this.activeSockets.get(sessionId);
    if (sock) {
      this.activeSockets.delete(sessionId);
      try {
        sock.end(undefined);
      } catch {
        // Ignored
      }
    }
  }

  private clearReconnectTimer(sessionId: string): void {
    const timer = this.reconnectTimers.get(sessionId);
    if (timer) {
      clearTimeout(timer);
      this.reconnectTimers.delete(sessionId);
    }
  }

  private sanitizeId(sessionId: string): string {
    const trimmed = sessionId.trim();
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(trimmed)) {
      throw new InvalidSessionIdError(trimmed);
    }
    return trimmed;
  }

  private getOrInitSession(sessionId: string): WhatsAppSessionInfo {
    let session = this.sessions.get(sessionId);
    if (!session) {
      session = {
        sessionId,
        status: 'DISCONNECTED',
        qrCode: null,
        qrCodeDataUrl: null,
        qrExpiresAt: null,
        connectedAt: null,
        updatedAt: new Date(),
        phoneNumber: null,
        name: null,
        lastError: null,
        reconnectAttempts: 0
      };
      this.sessions.set(sessionId, session);
    }
    return session;
  }

  private updateSessionStatus(
    session: WhatsAppSessionInfo,
    status: WhatsAppConnectionState,
    lastError: string | null = null
  ): void {
    session.status = status;
    session.lastError = lastError;
    session.updatedAt = new Date();
  }

  public getAllSessions(): SafeSessionStatusResponse[] {
    if (this.sessions.size === 0) {
      this.getOrInitSession('sesion-demo');
    }
    return Array.from(this.sessions.values()).map((s) => this.toSafeResponse(s));
  }

  public toSafeResponse(session: WhatsAppSessionInfo): SafeSessionStatusResponse {
    return {
      sessionId: session.sessionId,
      status: session.status,
      hasQr: session.qrCode !== null && (session.qrExpiresAt?.getTime() ?? 0) > Date.now(),
      qrExpiresAt: session.qrExpiresAt ? session.qrExpiresAt.toISOString() : null,
      connectedAt: session.connectedAt ? session.connectedAt.toISOString() : null,
      updatedAt: session.updatedAt.toISOString(),
      phoneNumber: session.phoneNumber,
      name: session.name,
      lastError: session.lastError
    };
  }
}
