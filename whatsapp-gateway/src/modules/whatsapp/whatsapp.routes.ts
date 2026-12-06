import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { WhatsAppController } from './whatsapp.controller.js';

export interface WhatsAppRoutesOptions {
  controller?: WhatsAppController;
}

export const whatsAppRoutes: FastifyPluginAsync<WhatsAppRoutesOptions> = async (
  fastify: FastifyInstance,
  options: WhatsAppRoutesOptions
) => {
  const controller = options.controller ?? new WhatsAppController();

  fastify.get('/sessions', controller.listSessions);
  fastify.post('/sessions/:sessionId/connect', controller.connect);
  fastify.get('/sessions/:sessionId/status', controller.getStatus);
  fastify.get('/sessions/:sessionId/qr', controller.getQr);
  fastify.get('/sessions/:sessionId/messages', controller.getMessages);
  fastify.post('/sessions/:sessionId/send-message', controller.sendMessage);
  fastify.post('/sessions/:sessionId/read', controller.markAsRead);
  fastify.get('/sessions/:sessionId/contacts/:jid/photo', controller.getProfilePicture);
  fastify.get('/sessions/:sessionId/messages/:messageId/download', controller.descargarMedio);
  fastify.post('/sessions/:sessionId/disconnect', controller.disconnect);
  fastify.delete('/sessions/:sessionId', controller.deleteSession);
};
