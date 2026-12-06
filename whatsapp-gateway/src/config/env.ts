import dotenv from 'dotenv';
import { z } from 'zod';

// Load .env file
dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1024).max(65535).default(3001),
  HOST: z.string().default('127.0.0.1'),
  API_KEY: z.string().min(16, 'API_KEY must be at least 16 characters long for security purposes'),
  SESSIONS_DIR: z.string().default('./sessions'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  RATE_LIMIT_TIME_WINDOW: z.string().default('1 minute'),
  WEBHOOK_URL: z.string().url().optional().or(z.literal('')),
  WEBHOOK_SECRET: z.string().optional()
});

export type Env = z.infer<typeof envSchema>;

export function getEnv(overrideEnv?: Record<string, string | undefined>): Env {
  const source = overrideEnv ?? process.env;
  const result = envSchema.safeParse(source);

  if (!result.success) {
    const errorDetails = result.error.errors
      .map((err) => `${err.path.join('.')}: ${err.message}`)
      .join(', ');
    throw new Error(`[EnvValidation] Invalid environment variables: ${errorDetails}`);
  }

  return result.data;
}

// Global cached env instance for runtime
export const env = getEnv();
