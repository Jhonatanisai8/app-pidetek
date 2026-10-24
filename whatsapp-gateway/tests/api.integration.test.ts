import { EventEmitter } from 'events';
import type { WASocket } from '@whiskeysockets/baileys';
import type { FastifyInstance } from 'fastify';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../src/app.js';
import { ConnectionManager } from '../src/modules/whatsapp/connection.manager.js';
import { WhatsAppService } from '../src/modules/whatsapp/whatsapp.service.js';
import type { ISessionRepository } from '../src/modules/whatsapp/whatsapp.types.js';

class MockWASocket {
  public readonly ev = new EventEmitter();
  public user?: { id: string; name?: string };
  public end = vi.fn();
  public logout = vi.fn().mockResolvedValue(undefined);
}

describe('Fastify REST API Integration Tests', () => {
  const TEST_API_KEY = 'test_api_key_valid_16_characters_min';
  let app: FastifyInstance;
  let mockSocket: MockWASocket;
  let connectionManager: ConnectionManager;

  beforeAll(async () => {
    mockSocket = new MockWASocket();

    const mockRepo: ISessionRepository = {
      getAuthState: vi.fn().mockResolvedValue({
        state: { creds: {}, keys: { get: vi.fn(), set: vi.fn() } },
        saveCreds: vi.fn().mockResolvedValue(undefined)
      }),
      hasCredentials: vi.fn().mockResolvedValue(false),
      removeCredentials: vi.fn().mockResolvedValue(undefined),
      listSessions: vi.fn().mockResolvedValue([])
    };

    connectionManager = new ConnectionManager(
      mockRepo,
      undefined,
      () => mockSocket as unknown as WASocket
    );

    const service = new WhatsAppService(mockRepo, connectionManager);
    app = buildApp({ service, apiKey: TEST_API_KEY });
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health is public and does not require an API key', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/health'
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body.status).toBe('ok');
    expect(body.service).toBe('whatsapp-gateway');
  });

  it('returns 401 when x-api-key is missing on protected routes', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/whatsapp/sessions/test-sess/status'
    });

    expect(res.statusCode).toBe(401);
    const body = JSON.parse(res.payload);
    expect(body.error).toBe('UNAUTHORIZED');
  });

  it('returns 403 when x-api-key is incorrect', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/whatsapp/sessions/test-sess/status',
      headers: {
        'x-api-key': 'incorrect_api_key_12345678'
      }
    });

    expect(res.statusCode).toBe(403);
    const body = JSON.parse(res.payload);
    expect(body.error).toBe('FORBIDDEN');
  });

  it('rejects invalid sessionId formats with 400 VALIDATION_ERROR', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/whatsapp/sessions/invalid@session!id/connect',
      headers: {
        'x-api-key': TEST_API_KEY
      }
    });

    expect(res.statusCode).toBe(400);
    const body = JSON.parse(res.payload);
    expect(body.error).toBe('VALIDATION_ERROR');
  });

  it('completes connection, QR retrieval, status check, and disconnection', async () => {
    const sessionId = 'session-tenant-1';

    // 1. Initial status is DISCONNECTED
    const resStatusInit = await app.inject({
      method: 'GET',
      url: `/api/v1/whatsapp/sessions/${sessionId}/status`,
      headers: { 'x-api-key': TEST_API_KEY }
    });
    expect(resStatusInit.statusCode).toBe(200);
    expect(JSON.parse(resStatusInit.payload).status).toBe('DISCONNECTED');

    // 2. Start connection
    const resConnect = await app.inject({
      method: 'POST',
      url: `/api/v1/whatsapp/sessions/${sessionId}/connect`,
      headers: { 'x-api-key': TEST_API_KEY }
    });
    expect(resConnect.statusCode).toBe(200);
    expect(JSON.parse(resConnect.payload).status).toBe('CONNECTING');

    // 3. QR request before QR emitted returns 404 QR_NOT_AVAILABLE
    const resQrBefore = await app.inject({
      method: 'GET',
      url: `/api/v1/whatsapp/sessions/${sessionId}/qr`,
      headers: { 'x-api-key': TEST_API_KEY }
    });
    expect(resQrBefore.statusCode).toBe(404);
    expect(JSON.parse(resQrBefore.payload).error).toBe('QR_NOT_AVAILABLE');

    // 4. Emit QR code
    mockSocket.ev.emit('connection.update', { qr: 'mock-qr-code-payload' });

    // 5. Query QR again -> 200 with QR data
    const resQrAfter = await app.inject({
      method: 'GET',
      url: `/api/v1/whatsapp/sessions/${sessionId}/qr`,
      headers: { 'x-api-key': TEST_API_KEY }
    });
    expect(resQrAfter.statusCode).toBe(200);
    const qrBody = JSON.parse(resQrAfter.payload);
    expect(qrBody.qr).toBe('mock-qr-code-payload');
    expect(qrBody.qrDataUrl).toMatch(/^data:image\/png;base64,/);

    // 6. Temporarily disconnect
    const resDisconnect = await app.inject({
      method: 'POST',
      url: `/api/v1/whatsapp/sessions/${sessionId}/disconnect`,
      headers: { 'x-api-key': TEST_API_KEY }
    });
    expect(resDisconnect.statusCode).toBe(200);
    expect(JSON.parse(resDisconnect.payload).status).toBe('DISCONNECTED');

    // 7. Delete / Logout session
    const resDelete = await app.inject({
      method: 'DELETE',
      url: `/api/v1/whatsapp/sessions/${sessionId}`,
      headers: { 'x-api-key': TEST_API_KEY }
    });
    expect(resDelete.statusCode).toBe(200);
    expect(JSON.parse(resDelete.payload).status).toBe('LOGGED_OUT');
  });
});
