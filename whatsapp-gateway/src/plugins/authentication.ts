import crypto from 'crypto';
import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';
import { env } from '../config/env.js';
import { createChildLogger } from '../shared/logger.js';

const logger = createChildLogger('AuthPlugin');

export interface AuthPluginOptions {
  apiKey?: string;
  publicPaths?: string[];
}

const authPluginAsync: FastifyPluginAsync<AuthPluginOptions> = async (fastify, options) => {
  const expectedApiKey = options.apiKey ?? env.API_KEY;
  const publicPaths = options.publicPaths ?? ['/health'];

  fastify.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
    // Skip public endpoints like health check
    if (publicPaths.some((path) => request.url.startsWith(path))) {
      return;
    }

    const clientApiKey =
      request.headers['x-api-key'] ||
      (request.query as Record<string, string>)?.apiKey ||
      (request.query as Record<string, string>)?.['x-api-key'];

    if (!clientApiKey || typeof clientApiKey !== 'string') {
      logger.warn({ ip: request.ip, url: request.url }, 'Missing x-api-key header');
      return reply.status(401).send({
        error: 'UNAUTHORIZED',
        message: 'Authentication required. Please provide a valid x-api-key header.'
      });
    }

    // Timing-safe comparison to prevent timing attacks
    const clientKeyBuffer = Buffer.from(clientApiKey);
    const expectedKeyBuffer = Buffer.from(expectedApiKey);

    if (
      clientKeyBuffer.length !== expectedKeyBuffer.length ||
      !crypto.timingSafeEqual(clientKeyBuffer, expectedKeyBuffer)
    ) {
      logger.warn({ ip: request.ip, url: request.url }, 'Invalid x-api-key provided');
      return reply.status(403).send({
        error: 'FORBIDDEN',
        message: 'Invalid API key provided.'
      });
    }
  });
};

export const authenticationPlugin = fp(authPluginAsync, {
  name: 'authentication-plugin'
});
