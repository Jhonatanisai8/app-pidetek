import type { FastifyError, FastifyInstance, FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { WhatsAppGatewayError } from '../modules/whatsapp/whatsapp.errors.js';
import { createChildLogger } from '../shared/logger.js';

const logger = createChildLogger('ErrorHandlerPlugin');

const errorHandlerPluginAsync: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  fastify.setErrorHandler((error: FastifyError | Error, request, reply) => {
    // 1. Zod request validation error
    if (error instanceof ZodError) {
      const details = error.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message
      }));

      return reply.status(400).send({
        error: 'VALIDATION_ERROR',
        message: 'Invalid request data provided',
        details
      });
    }

    // 2. Custom domain gateway error
    if (error instanceof WhatsAppGatewayError) {
      return reply.status(error.statusCode).send({
        error: error.code,
        message: error.message
      });
    }

    // 3. Fastify built-in errors (e.g. Rate limit 429 or schema errors)
    const statusCode = (error as FastifyError).statusCode ?? 500;
    if (statusCode === 429) {
      return reply.status(429).send({
        error: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests. Please slow down and try again later.'
      });
    }

    // 4. Unexpected server error
    logger.error(
      {
        url: request.url,
        method: request.method,
        error: error.message,
        stack: env.NODE_ENV === 'development' ? error.stack : undefined
      },
      'Unhandled internal server error'
    );

    return reply.status(500).send({
      error: 'INTERNAL_SERVER_ERROR',
      message:
        env.NODE_ENV === 'production'
          ? 'An unexpected internal server error occurred.'
          : error.message
    });
  });
};

export const errorHandlerPlugin = fp(errorHandlerPluginAsync, {
  name: 'error-handler-plugin'
});
