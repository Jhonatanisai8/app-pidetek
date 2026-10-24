import pino from 'pino';
import { env } from '../config/env.js';

export const logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    paths: [
      'req.headers["x-api-key"]',
      'req.headers.authorization',
      'headers["x-api-key"]',
      'headers.authorization',
      'apiKey',
      'creds',
      'credentials',
      'keys',
      'token',
      'secret',
      'password',
      'auth'
    ],
    remove: true
  },
  transport:
    env.NODE_ENV === 'development'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname'
          }
        }
      : undefined
});

export function createChildLogger(moduleName: string) {
  return logger.child({ module: moduleName });
}
