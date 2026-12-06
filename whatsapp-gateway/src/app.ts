import fs from 'fs/promises';
import path from 'path';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import fastify, { type FastifyBaseLogger, type FastifyInstance } from 'fastify';
import { env } from './config/env.js';
import { WhatsAppController } from './modules/whatsapp/whatsapp.controller.js';
import { whatsAppRoutes } from './modules/whatsapp/whatsapp.routes.js';
import { WhatsAppService } from './modules/whatsapp/whatsapp.service.js';
import { authenticationPlugin } from './plugins/authentication.js';
import { errorHandlerPlugin } from './plugins/error-handler.js';
import { logger } from './shared/logger.js';

export interface AppOptions {
  service?: WhatsAppService;
  apiKey?: string;
}

export function buildApp(options: AppOptions = {}): FastifyInstance {
  const app = fastify({
    loggerInstance: logger as unknown as FastifyBaseLogger
  });

  // CORS: Restrictive configuration (no wildcard '*' allowed)
  void app.register(cors, {
    origin: (origin, cb) => {
      // Allow requests with no origin (curl, mobile apps) or 'null' (local file:/// in browser)
      if (!origin || origin === 'null') {
        cb(null, true);
        return;
      }

      // Allow loopback origins for local development
      if (
        origin === 'http://localhost:3000' ||
        origin === 'http://127.0.0.1:3000' ||
        origin === 'http://localhost:3001' ||
        origin === 'http://127.0.0.1:3001' ||
        origin === 'http://localhost:5173' || // Vite dev server fallback
        origin === 'http://localhost:8080' // Spring Boot backend
      ) {
        cb(null, true);
        return;
      }

      cb(new Error('CORS not allowed for this origin'), false);
    },
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'x-api-key']
  });

  // Rate Limiting to protect sensitive and connection endpoints
  void app.register(rateLimit, {
    max: env.RATE_LIMIT_MAX,
    timeWindow: env.RATE_LIMIT_TIME_WINDOW,
    allowList: ['127.0.0.1'] // Do not block localhost in tests
  });

  // Support form-urlencoded or empty body requests without body payload
  app.addContentTypeParser(
    'application/x-www-form-urlencoded',
    (_request, _payload, done) => {
      done(null, null);
    }
  );

  // Centralized Error Handler
  void app.register(errorHandlerPlugin);

  // Authentication Plugin (x-api-key header check)
  void app.register(authenticationPlugin, {
    apiKey: options.apiKey ?? env.API_KEY,
    publicPaths: ['/health', '/qr-view']
  });

  // Health Check Endpoint (Public, no API key needed)
  app.get('/health', async () => {
    return {
      status: 'ok',
      service: 'whatsapp-gateway',
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    };
  });

  // Live QR Web Viewer (Public, served directly by Fastify)
  app.get('/qr-view', async (_req, reply) => {
    try {
      const htmlPath = path.resolve(process.cwd(), 'ver-qr.html');
      const htmlContent = await fs.readFile(htmlPath, 'utf-8');
      return reply.type('text/html').send(htmlContent);
    } catch {
      return reply.status(404).send('Visualizador ver-qr.html no encontrado');
    }
  });

  // Register WhatsApp Routes
  const service = options.service ?? new WhatsAppService();
  const controller = new WhatsAppController(service);

  void app.register(whatsAppRoutes, {
    prefix: '/api/v1/whatsapp',
    controller
  });

  return app;
}
