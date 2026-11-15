import { createChildLogger } from '../../shared/logger.js';
import { ConnectionManager } from './connection.manager.js';
import { FileSystemSessionRepository } from './session.repository.js';
import type {
  ISessionRepository,
  QrResponse,
  SafeSessionStatusResponse,
  SendMessageResponse
} from './whatsapp.types.js';

const logger = createChildLogger('WhatsAppService');

export class WhatsAppService {
  private readonly connectionManager: ConnectionManager;
  private readonly sessionRepository: ISessionRepository;

  constructor(
    sessionRepository: ISessionRepository = new FileSystemSessionRepository(),
    connectionManager?: ConnectionManager
  ) {
    this.sessionRepository = sessionRepository;
    this.connectionManager = connectionManager ?? new ConnectionManager(this.sessionRepository);
  }

  public getConnectionManager(): ConnectionManager {
    return this.connectionManager;
  }

  public getSessionRepository(): ISessionRepository {
    return this.sessionRepository;
  }

  /**
   * Starts connection attempt for a session
   */
  public async connectSession(sessionId: string): Promise<SafeSessionStatusResponse> {
    logger.info({ sessionId }, 'Initiating connection for session');
    const session = await this.connectionManager.connect(sessionId);
    return this.connectionManager.toSafeResponse(session);
  }

  /**
   * Retrieves safe status of a session
   */
  public getSessionStatus(sessionId: string): SafeSessionStatusResponse {
    return this.connectionManager.getStatus(sessionId);
  }

  /**
   * Gets the active QR code for a session
   */
  public async getSessionQr(sessionId: string): Promise<QrResponse> {
    const { qr, qrDataUrl, expiresAt } = await this.connectionManager.getQr(sessionId);
    return {
      sessionId,
      qr,
      qrDataUrl,
      expiresAt: expiresAt.toISOString()
    };
  }

  /**
   * Retrieves recent messages received by this session
   */
  public getSessionMessages(sessionId: string) {
    return this.connectionManager.getMessages(sessionId);
  }

  /**
   * Sends an outgoing text message from a session
   */
  public async sendMessage(
    sessionId: string,
    to: string,
    text: string
  ): Promise<SendMessageResponse> {
    return await this.connectionManager.sendTextMessage(sessionId, to, text);
  }

  /**
   * Temporarily disconnects the session (keeps credentials)
   */
  public async disconnectSession(sessionId: string): Promise<SafeSessionStatusResponse> {
    logger.info({ sessionId }, 'Temporarily disconnecting session');
    return await this.connectionManager.disconnect(sessionId);
  }

  /**
   * Closes session and completely removes credentials
   */
  public async deleteSession(sessionId: string): Promise<SafeSessionStatusResponse> {
    logger.info({ sessionId }, 'Deleting session and credentials');
    return await this.connectionManager.logout(sessionId);
  }

  /**
   * Restores sessions that have stored credentials on disk upon gateway boot
   */
  public async restorePersistedSessions(): Promise<void> {
    try {
      const storedSessions = await this.sessionRepository.listSessions();
      if (storedSessions.length === 0) {
        logger.info('No persisted sessions found to restore');
        return;
      }

      logger.info(
        { count: storedSessions.length, sessions: storedSessions },
        'Restoring persisted WhatsApp sessions'
      );

      for (const sessionId of storedSessions) {
        try {
          logger.info({ sessionId }, 'Auto-restoring persisted session');
          await this.connectionManager.connect(sessionId);
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Unknown error';
          logger.warn({ sessionId, error: msg }, 'Failed to auto-restore persisted session');
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      logger.error({ error: msg }, 'Error scanning persisted sessions');
    }
  }
}
