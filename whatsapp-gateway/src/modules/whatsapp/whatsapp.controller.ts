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

export class WhatsAppController {
  private readonly service: WhatsAppService;

  constructor(service: WhatsAppService = new WhatsAppService()) {
    this.service = service;
  }

  public getService(): WhatsAppService {
    return this.service;
  }

  public connect = async (
    request: FastifyRequest<{ Params: SessionIdParam }>,
    reply: FastifyReply
  ): Promise<void> => {
    const { sessionId } = sessionIdParamSchema.parse(request.params);
    const result = await this.service.connectSession(sessionId);
    reply.status(200).send(result);
  };

  public getStatus = async (
    request: FastifyRequest<{ Params: SessionIdParam }>,
    reply: FastifyReply
  ): Promise<void> => {
    const { sessionId } = sessionIdParamSchema.parse(request.params);
    const result = this.service.getSessionStatus(sessionId);
    reply.status(200).send(result);
  };

  public getQr = async (
    request: FastifyRequest<{ Params: SessionIdParam }>,
    reply: FastifyReply
  ): Promise<void> => {
    const { sessionId } = sessionIdParamSchema.parse(request.params);
    const result = await this.service.getSessionQr(sessionId);
    reply.status(200).send(result);
  };

  public disconnect = async (
    request: FastifyRequest<{ Params: SessionIdParam }>,
    reply: FastifyReply
  ): Promise<void> => {
    const { sessionId } = sessionIdParamSchema.parse(request.params);
    const result = await this.service.disconnectSession(sessionId);
    reply.status(200).send(result);
  };

  public deleteSession = async (
    request: FastifyRequest<{ Params: SessionIdParam }>,
    reply: FastifyReply
  ): Promise<void> => {
    const { sessionId } = sessionIdParamSchema.parse(request.params);
    const result = await this.service.deleteSession(sessionId);
    reply.status(200).send(result);
  };
}
