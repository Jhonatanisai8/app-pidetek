import { describe, expect, it } from 'vitest';
import { getEnv } from '../src/config/env.js';

describe('Environment Configuration Validation', () => {
  const validBaseEnv = {
    NODE_ENV: 'test',
    PORT: '4000',
    HOST: '127.0.0.1',
    API_KEY: 'super_secret_test_key_with_sufficient_length_123',
    SESSIONS_DIR: './test-sessions',
    LOG_LEVEL: 'silent',
    RATE_LIMIT_MAX: '50',
    RATE_LIMIT_TIME_WINDOW: '1 minute'
  };

  it('successfully parses valid environment variables', () => {
    const parsed = getEnv(validBaseEnv);
    expect(parsed.PORT).toBe(4000);
    expect(parsed.HOST).toBe('127.0.0.1');
    expect(parsed.API_KEY).toBe('super_secret_test_key_with_sufficient_length_123');
    expect(parsed.LOG_LEVEL).toBe('silent');
  });

  it('rejects an API key that is shorter than 16 characters', () => {
    expect(() =>
      getEnv({
        ...validBaseEnv,
        API_KEY: 'short_key'
      })
    ).toThrow(/API_KEY must be at least 16 characters/);
  });

  it('rejects an invalid port number', () => {
    expect(() =>
      getEnv({
        ...validBaseEnv,
        PORT: 'not-a-number'
      })
    ).toThrow(/Invalid environment variables/);

    expect(() =>
      getEnv({
        ...validBaseEnv,
        PORT: '99999'
      })
    ).toThrow(/Invalid environment variables/);
  });

  it('rejects an invalid LOG_LEVEL', () => {
    expect(() =>
      getEnv({
        ...validBaseEnv,
        LOG_LEVEL: 'verbose'
      })
    ).toThrow(/Invalid environment variables/);
  });
});
