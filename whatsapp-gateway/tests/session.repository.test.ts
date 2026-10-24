import fs from 'fs/promises';
import path from 'path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { FileSystemSessionRepository } from '../src/modules/whatsapp/session.repository.js';
import { InvalidSessionIdError } from '../src/modules/whatsapp/whatsapp.errors.js';

describe('FileSystemSessionRepository Isolation & Storage', () => {
  const testDir = path.resolve('./temp-test-sessions');
  let repository: FileSystemSessionRepository;

  beforeAll(async () => {
    await fs.mkdir(testDir, { recursive: true });
    repository = new FileSystemSessionRepository(testDir);
  });

  afterAll(async () => {
    await fs.rm(testDir, { recursive: true, force: true });
  });

  it('rejects malicious or invalid session IDs to prevent path traversal', () => {
    expect(() => repository.sanitizeSessionId('../malicious')).toThrow(InvalidSessionIdError);
    expect(() => repository.sanitizeSessionId('session/with/slashes')).toThrow(
      InvalidSessionIdError
    );
    expect(() => repository.sanitizeSessionId('session\\with\\backslashes')).toThrow(
      InvalidSessionIdError
    );
    expect(() => repository.sanitizeSessionId('session with spaces')).toThrow(
      InvalidSessionIdError
    );
    expect(() => repository.sanitizeSessionId('')).toThrow(InvalidSessionIdError);
  });

  it('accepts valid alphanumeric, hyphen and underscore session IDs', () => {
    expect(repository.sanitizeSessionId('test_session-01')).toBe('test_session-01');
    expect(repository.sanitizeSessionId('tenant123')).toBe('tenant123');
  });

  it('correctly reports when credentials do not exist', async () => {
    const exists = await repository.hasCredentials('non-existent-session');
    expect(exists).toBe(false);
  });

  it('isolates credentials in separate directories and reports existence accurately', async () => {
    const sessionA = 'session-a';
    const sessionB = 'session-b';

    const dirA = path.join(testDir, sessionA);
    const dirB = path.join(testDir, sessionB);

    await fs.mkdir(dirA, { recursive: true });
    await fs.mkdir(dirB, { recursive: true });

    // Put creds.json only in sessionA
    await fs.writeFile(path.join(dirA, 'creds.json'), JSON.stringify({ me: { id: 'test' } }));

    expect(await repository.hasCredentials(sessionA)).toBe(true);
    expect(await repository.hasCredentials(sessionB)).toBe(false);

    const list = await repository.listSessions();
    expect(list).toContain(sessionA);
    expect(list).not.toContain(sessionB);
  });

  it('removes session credentials cleanly without affecting other sessions', async () => {
    const sessionA = 'session-to-keep';
    const sessionB = 'session-to-remove';

    const dirA = path.join(testDir, sessionA);
    const dirB = path.join(testDir, sessionB);

    await fs.mkdir(dirA, { recursive: true });
    await fs.mkdir(dirB, { recursive: true });

    await fs.writeFile(path.join(dirA, 'creds.json'), JSON.stringify({ me: { id: 'keep' } }));
    await fs.writeFile(path.join(dirB, 'creds.json'), JSON.stringify({ me: { id: 'remove' } }));

    await repository.removeCredentials(sessionB);

    expect(await repository.hasCredentials(sessionA)).toBe(true);
    expect(await repository.hasCredentials(sessionB)).toBe(false);

    const list = await repository.listSessions();
    expect(list).toContain(sessionA);
    expect(list).not.toContain(sessionB);
  });
});
