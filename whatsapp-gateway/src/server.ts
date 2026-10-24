import { buildApp } from './app.js';
import { env } from './config/env.js';
import { WhatsAppService } from './modules/whatsapp/whatsapp.service.js';
import { logger } from './shared/logger.js';

async function startServer(): Promise<void> {
  const service = new WhatsAppService();
  const app = buildApp({ service });

  // Handle graceful shutdown
  const shutdown = async (signal: string) => {
    logger.info({ signal }, 'Received termination signal, shutting down gracefully...');
    try {
      await app.close();
      logger.info('Server closed successfully');
      process.exit(0);
    } catch (err) {
      logger.error({ error: err }, 'Error during graceful shutdown');
      process.exit(1);
    }
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));

  try {
    await app.listen({ port: env.PORT, host: env.HOST });
    logger.info(
      {
        host: env.HOST,
        port: env.PORT,
        nodeEnv: env.NODE_ENV,
        nodeVersion: process.version
      },
      `🚀 WhatsApp Gateway is running at http://${env.HOST}:${env.PORT}`
    );

    // Auto-restore any previously connected sessions
    await service.restorePersistedSessions();
  } catch (error) {
    logger.error({ error }, 'Failed to start server');
    process.exit(1);
  }
}

void startServer();
