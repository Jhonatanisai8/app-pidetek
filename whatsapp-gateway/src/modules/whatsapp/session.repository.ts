import fs from 'fs/promises';
import path from 'path';
import { useMultiFileAuthState } from '@whiskeysockets/baileys';
import { env } from '../../config/env.js';
import { createChildLogger } from '../../shared/logger.js';
import { CredentialStorageError, InvalidSessionIdError } from './whatsapp.errors.js';
import type { ISessionRepository, SessionAuthStateResult } from './whatsapp.types.js';

const logger = createChildLogger('SessionRepository');

/**
 * FileSystemSessionRepository
 *
 * Persists Baileys authentication credentials to isolated filesystem directories.
 *
 * ⚠️ DEVELOPMENT & TESTING NOTE / PRODUCTION LIMITATIONS:
 * 1. Concurrency: Filesystem storage is bound to a single process/node instance.
 *    In multi-container/serverless deployments (e.g., Kubernetes pods), concurrent writes
 *    to a shared volume will cause file-locking conflicts and session corruption.
 * 2. Encryption-at-Rest: Credentials stored on the local disk are in plain/Base64 JSON.
 *    For production SaaS (PedidoFlow), implement a database repository (e.g., PostgreSQL
 *    with pgcrypto or application-level AES-256-GCM encryption) with distributed locks.
 * 3. Ephemeral storage: Container restarts in environments without persistent volume mounts
 *    will lose credentials.
 *
 * This implementation is isolated behind the ISessionRepository interface so it can be swapped
 * with DatabaseSessionRepository without modifying connection or business logic.
 */
export class FileSystemSessionRepository implements ISessionRepository {
  private readonly baseDir: string;
  private static readonly SESSION_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

  constructor(baseDir: string = env.SESSIONS_DIR) {
    this.baseDir = path.resolve(baseDir);
  }

  /**
   * Validates sessionId to prevent directory traversal and illegal characters
   */
  public sanitizeSessionId(sessionId: string): string {
    const trimmed = sessionId.trim();
    if (!FileSystemSessionRepository.SESSION_ID_REGEX.test(trimmed)) {
      throw new InvalidSessionIdError(trimmed);
    }
    return trimmed;
  }

  private getSessionDirectory(sessionId: string): string {
    const safeId = this.sanitizeSessionId(sessionId);
    const resolvedPath = path.resolve(this.baseDir, safeId);

    // Guard against directory traversal
    if (!resolvedPath.startsWith(this.baseDir)) {
      throw new InvalidSessionIdError(sessionId);
    }

    return resolvedPath;
  }

  /**
   * Initializes or loads the auth state for a specific session
   */
  public async getAuthState(sessionId: string): Promise<SessionAuthStateResult> {
    const sessionDir = this.getSessionDirectory(sessionId);

    try {
      // Ensure session folder exists with restricted permissions (read/write/exec only for owner)
      await fs.mkdir(sessionDir, { recursive: true, mode: 0o700 });

      const authState = await useMultiFileAuthState(sessionDir);

      logger.debug(
        { sessionId: this.sanitizeSessionId(sessionId) },
        'Loaded auth state from filesystem storage'
      );

      return authState;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      logger.error(
        { sessionId: this.sanitizeSessionId(sessionId), error: message },
        'Failed to get auth state'
      );
      throw new CredentialStorageError(`Failed to initialize or read session storage: ${message}`);
    }
  }

  /**
   * Checks if valid credentials exist on disk for the given session
   */
  public async hasCredentials(sessionId: string): Promise<boolean> {
    const sessionDir = this.getSessionDirectory(sessionId);
    const credsFile = path.join(sessionDir, 'creds.json');

    try {
      const stat = await fs.stat(credsFile);
      return stat.isFile() && stat.size > 0;
    } catch {
      return false;
    }
  }

  /**
   * Completely removes all credentials and files for the given session
   */
  public async removeCredentials(sessionId: string): Promise<void> {
    const sessionDir = this.getSessionDirectory(sessionId);

    try {
      await fs.rm(sessionDir, { recursive: true, force: true });
      logger.info(
        { sessionId: this.sanitizeSessionId(sessionId) },
        'Session credentials directory deleted successfully'
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      logger.error(
        { sessionId: this.sanitizeSessionId(sessionId), error: message },
        'Failed to remove session credentials'
      );
      throw new CredentialStorageError(`Failed to delete session files: ${message}`);
    }
  }

  /**
   * Lists all session identifiers that have credential folders
   */
  public async listSessions(): Promise<string[]> {
    try {
      await fs.mkdir(this.baseDir, { recursive: true, mode: 0o700 });
      const entries = await fs.readdir(this.baseDir, { withFileTypes: true });

      const sessions: string[] = [];
      for (const entry of entries) {
        if (entry.isDirectory() && FileSystemSessionRepository.SESSION_ID_REGEX.test(entry.name)) {
          const credsFile = path.join(this.baseDir, entry.name, 'creds.json');
          try {
            const stat = await fs.stat(credsFile);
            if (stat.isFile() && stat.size > 0) {
              sessions.push(entry.name);
            }
          } catch {
            // No valid creds.json, skip
          }
        }
      }

      return sessions;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      logger.warn({ error: message }, 'Failed to list session directories');
      return [];
    }
  }
}
