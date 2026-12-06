import type { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { WhatsAppService } from './whatsapp.service.js';

export const sessionIdParamSchema = z.object({
  sessionId: z
    .string()
    .trim()
    .min(1, 'sessionId cannot be empty')
    .max(64, 'sessionId cannot exceed 64 characters')
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      'sessionId must contain only alphanumeric characters, underscores, or hyphens'
    )
});

export type SessionIdParam = z.infer<typeof sessionIdParamSchema>;

export const sendMessageBodySchema = z
  .object({
    to: z.string().trim().optional(),
    recipient: z.string().trim().optional(),
    destinatario: z.string().trim().optional(),
    text: z.string().trim().optional(),
    message: z.string().trim().optional(),
    texto: z.string().trim().optional(),
    imageUrl: z.string().trim().optional()
  })
  .refine(
    (data) => Boolean(data.to || data.recipient || data.destinatario),
    { message: 'Recipient phone or JID (to/recipient/destinatario) is required' }
  )
  .refine(
    (data) => Boolean(data.text || data.message || data.texto),
    { message: 'Message text (text/message/texto) cannot be empty' }
  )
  .transform((data) => ({
    to: (data.to || data.recipient || data.destinatario)!,
    text: (data.text || data.message || data.texto)!,
    imageUrl: data.imageUrl
  }));

export type SendMessageBody = z.infer<typeof sendMessageBodySchema>;

export class WhatsAppController {
  private readonly service: WhatsAppService;

  constructor(service: WhatsAppService = new WhatsAppService()) {
    this.service = service;
  }

  public getService(): WhatsAppService {
    return this.service;
  }

  public listarSesiones = async (
    _request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> => {
    const result = this.service.obtenerTodasLasSesiones();
    reply.status(200).send(result);
  };

  public listSessions = this.listarSesiones;

  public conectar = async (
    request: FastifyRequest<{ Params: SessionIdParam }>,
    reply: FastifyReply
  ): Promise<void> => {
    const { sessionId } = sessionIdParamSchema.parse(request.params);
    const result = await this.service.conectarSesion(sessionId);
    reply.status(200).send(result);
  };

  public connect = this.conectar;

  public obtenerEstado = async (
    request: FastifyRequest<{ Params: SessionIdParam }>,
    reply: FastifyReply
  ): Promise<void> => {
    const { sessionId } = sessionIdParamSchema.parse(request.params);
    const result = this.service.obtenerEstadoSesion(sessionId);
    reply.status(200).send(result);
  };

  public getStatus = this.obtenerEstado;

  public obtenerQr = async (
    request: FastifyRequest<{ Params: SessionIdParam }>,
    reply: FastifyReply
  ): Promise<void> => {
    const { sessionId } = sessionIdParamSchema.parse(request.params);
    const result = await this.service.obtenerQrSesion(sessionId);
    reply.status(200).send(result);
  };

  public getQr = this.obtenerQr;

  public obtenerMensajes = async (
    request: FastifyRequest<{ Params: SessionIdParam }>,
    reply: FastifyReply
  ): Promise<void> => {
    const { sessionId } = sessionIdParamSchema.parse(request.params);
    const messages = this.service.obtenerMensajesSesion(sessionId);
    reply.status(200).send({
      sessionId,
      total: messages.length,
      messages
    });
  };

  public getMessages = this.obtenerMensajes;

  public enviarMensaje = async (
    request: FastifyRequest<{ Params: SessionIdParam; Body: SendMessageBody }>,
    reply: FastifyReply
  ): Promise<void> => {
    const { sessionId } = sessionIdParamSchema.parse(request.params);
    const body = sendMessageBodySchema.parse(request.body);
    const result = await this.service.enviarMensajeTexto(sessionId, body.to, body.text, body.imageUrl);
    reply.status(200).send(result);
  };

  public sendMessage = this.enviarMensaje;

  public desconectar = async (
    request: FastifyRequest<{ Params: SessionIdParam }>,
    reply: FastifyReply
  ): Promise<void> => {
    const { sessionId } = sessionIdParamSchema.parse(request.params);
    const result = await this.service.desconectarSesion(sessionId);
    reply.status(200).send(result);
  };

  public disconnect = this.desconectar;

  public eliminar = async (
    request: FastifyRequest<{ Params: SessionIdParam }>,
    reply: FastifyReply
  ): Promise<void> => {
    const { sessionId } = sessionIdParamSchema.parse(request.params);
    const result = await this.service.eliminarSesion(sessionId);
    reply.status(200).send(result);
  };

  public deleteSession = this.eliminar;

  public marcarComoLeido = async (
    request: FastifyRequest<{
      Params: SessionIdParam;
      Body?: { jid?: string; chatId?: string; messageIds?: string[] };
    }>,
    reply: FastifyReply
  ): Promise<void> => {
    const { sessionId } = sessionIdParamSchema.parse(request.params);
    const body = (request.body as { jid?: string; chatId?: string; messageIds?: string[] }) || {};
    const targetChat = body.jid || body.chatId || '';
    const messageIds = body.messageIds;

    const result = await this.service.marcarChatComoLeido(sessionId, targetChat, messageIds);
    reply.status(200).send(result);
  };

  public markAsRead = this.marcarComoLeido;

  public obtenerFotoPerfil = async (
    request: FastifyRequest<{
      Params: SessionIdParam & { jid: string };
    }>,
    reply: FastifyReply
  ): Promise<void> => {
    const { sessionId } = sessionIdParamSchema.parse(request.params);
    const { jid } = request.params as { jid: string };

    const result = await this.service.obtenerFotoPerfil(sessionId, jid);
    reply.status(200).send(result);
  };

  public getProfilePicture = this.obtenerFotoPerfil;

  public descargarMedio = async (
    request: FastifyRequest<{
      Params: SessionIdParam & { messageId: string };
    }>,
    reply: FastifyReply
  ): Promise<void> => {
    const { sessionId } = sessionIdParamSchema.parse(request.params);
    const { messageId } = request.params as { messageId: string };

    const media = await this.service.descargarMedio(sessionId, messageId);
    if (!media) {
      reply.status(404).send({ error: 'NOT_FOUND', message: 'Media not found or expired' });
      return;
    }

    reply
      .header('Content-Type', media.mimetype)
      .header('Content-Disposition', 'inline')
      .status(200)
      .send(media.buffer);
  };
}
