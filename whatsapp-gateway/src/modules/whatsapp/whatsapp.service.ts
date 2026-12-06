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
   * Obtiene la lista de todas las sesiones registradas
   */
  public obtenerTodasLasSesiones(): SafeSessionStatusResponse[] {
    return this.connectionManager.getAllSessions();
  }

  public getAllSessions(): SafeSessionStatusResponse[] {
    return this.obtenerTodasLasSesiones();
  }

  /**
   * Inicia el intento de conexión para una sesión de WhatsApp
   */
  public async conectarSesion(sessionId: string): Promise<SafeSessionStatusResponse> {
    logger.info({ sessionId }, 'Iniciando conexión para sesión');
    const session = await this.connectionManager.connect(sessionId);
    return this.connectionManager.toSafeResponse(session);
  }

  public async connectSession(sessionId: string): Promise<SafeSessionStatusResponse> {
    return this.conectarSesion(sessionId);
  }

  /**
   * Obtiene el estado seguro y sanitizado de una sesión
   */
  public obtenerEstadoSesion(sessionId: string): SafeSessionStatusResponse {
    return this.connectionManager.getStatus(sessionId);
  }

  public getSessionStatus(sessionId: string): SafeSessionStatusResponse {
    return this.obtenerEstadoSesion(sessionId);
  }

  /**
   * Obtiene el código QR activo para vinculación
   */
  public async obtenerQrSesion(sessionId: string): Promise<QrResponse> {
    const { qr, qrDataUrl, expiresAt } = await this.connectionManager.getQr(sessionId);
    return {
      sessionId,
      qr,
      qrDataUrl,
      expiresAt: expiresAt.toISOString()
    };
  }

  public async getSessionQr(sessionId: string): Promise<QrResponse> {
    return this.obtenerQrSesion(sessionId);
  }

  /**
   * Obtiene los mensajes recientes recibidos en la sesión
   */
  public obtenerMensajesSesion(sessionId: string) {
    return this.connectionManager.getMessages(sessionId);
  }

  public getSessionMessages(sessionId: string) {
    return this.obtenerMensajesSesion(sessionId);
  }

  /**
   * Envía un mensaje de texto saliente desde una sesión
   */
  public async enviarMensajeTexto(
    sessionId: string,
    destinatario: string,
    texto: string,
    imageUrl?: string
  ): Promise<SendMessageResponse> {
    return await this.connectionManager.sendTextMessage(sessionId, destinatario, texto, imageUrl);
  }

  public async sendMessage(
    sessionId: string,
    to: string,
    text: string
  ): Promise<SendMessageResponse> {
    return this.enviarMensajeTexto(sessionId, to, text);
  }

  /**
   * Marca mensajes de un chat como leídos en WhatsApp
   */
  public async marcarChatComoLeido(
    sessionId: string,
    targetChat: string,
    messageIds?: string[]
  ): Promise<{ success: boolean; count: number }> {
    return await this.connectionManager.markChatAsRead(sessionId, targetChat, messageIds);
  }

  public async markChatAsRead(
    sessionId: string,
    targetChat: string,
    messageIds?: string[]
  ): Promise<{ success: boolean; count: number }> {
    return this.marcarChatComoLeido(sessionId, targetChat, messageIds);
  }

  /**
   * Obtiene la URL de la foto de perfil del contacto
   */
  public async obtenerFotoPerfil(
    sessionId: string,
    targetJid: string
  ): Promise<{ profilePictureUrl: string | null }> {
    return await this.connectionManager.getProfilePictureUrl(sessionId, targetJid);
  }

  public async getProfilePictureUrl(
    sessionId: string,
    targetJid: string
  ): Promise<{ profilePictureUrl: string | null }> {
    return this.obtenerFotoPerfil(sessionId, targetJid);
  }

  /**
   * Descarga el archivo binario del medio (video, audio, foto, documento)
   */
  public async descargarMedio(
    sessionId: string,
    messageId: string
  ): Promise<{ buffer: Buffer; mimetype: string } | null> {
    return await this.connectionManager.downloadMedia(sessionId, messageId);
  }

  /**
   * Desconecta temporalmente la sesión conservando credenciales
   */
  public async desconectarSesion(sessionId: string): Promise<SafeSessionStatusResponse> {
    logger.info({ sessionId }, 'Desconectando sesión temporalmente');
    return await this.connectionManager.disconnect(sessionId);
  }

  public async disconnectSession(sessionId: string): Promise<SafeSessionStatusResponse> {
    return this.desconectarSesion(sessionId);
  }

  /**
   * Cierra sesión y elimina definitivamente las credenciales del almacenamiento
   */
  public async eliminarSesion(sessionId: string): Promise<SafeSessionStatusResponse> {
    logger.info({ sessionId }, 'Eliminando sesión y credenciales');
    return await this.connectionManager.logout(sessionId);
  }

  public async deleteSession(sessionId: string): Promise<SafeSessionStatusResponse> {
    return this.eliminarSesion(sessionId);
  }

  /**
   * Restaura sesiones persistidas en disco al arrancar el servicio
   */
  public async restaurarSesionesPersistidas(): Promise<void> {
    try {
      const storedSessions = await this.sessionRepository.listSessions();
      if (storedSessions.length === 0) {
        logger.info('No hay sesiones persistidas para restaurar');
        return;
      }

      logger.info(
        { count: storedSessions.length, sessions: storedSessions },
        'Restaurando sesiones persistidas de WhatsApp'
      );

      for (const sessionId of storedSessions) {
        try {
          logger.info({ sessionId }, 'Auto-restaurando sesión persistida');
          await this.connectionManager.connect(sessionId);
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Unknown error';
          logger.warn({ sessionId, error: msg }, 'Error al auto-restaurar sesión');
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      logger.error({ error: msg }, 'Error escaneando sesiones persistidas');
    }
  }

  public async restorePersistedSessions(): Promise<void> {
    return this.restaurarSesionesPersistidas();
  }
}
