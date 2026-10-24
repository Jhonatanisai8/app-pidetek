import { EventEmitter } from 'events';
import { Boom } from '@hapi/boom';
import { DisconnectReason, type WASocket } from '@whiskeysockets/baileys';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConnectionManager } from '../src/modules/whatsapp/connection.manager.js';
import {
  QrExpiredError,
  QrNotAvailableError,
  SessionAlreadyConnectedError
} from '../src/modules/whatsapp/whatsapp.errors.js';
import type { ISessionRepository } from '../src/modules/whatsapp/whatsapp.types.js';

class MockWASocket {
  public readonly ev = new EventEmitter();
  public user?: { id: string; name?: string };
  public end = vi.fn();
  public logout = vi.fn().mockResolvedValue(undefined);
}

describe('ConnectionManager Unit Tests', () => {
  let mockSocket: MockWASocket;
  let mockRepository: ISessionRepository;
  let connectionManager: ConnectionManager;

  beforeEach(() => {
    mockSocket = new MockWASocket();

    mockRepository = {
      getAuthState: vi.fn().mockResolvedValue({
        state: { creds: {}, keys: { get: vi.fn(), set: vi.fn() } },
        saveCreds: vi.fn().mockResolvedValue(undefined)
      }),
      hasCredentials: vi.fn().mockResolvedValue(false),
      removeCredentials: vi.fn().mockResolvedValue(undefined),
      listSessions: vi.fn().mockResolvedValue([])
    };

    connectionManager = new ConnectionManager(
      mockRepository,
      undefined,
      () => mockSocket as unknown as WASocket
    );
  });

  it('starts in DISCONNECTED state for a new session', () => {
    const status = connectionManager.getStatus('session-1');
    expect(status.status).toBe('DISCONNECTED');
    expect(status.hasQr).toBe(false);
  });

  it('connects and transitions through CONNECTING, QR_REQUIRED and CONNECTED', async () => {
    const connectPromise = connectionManager.connect('session-1');
    expect(connectionManager.getStatus('session-1').status).toBe('CONNECTING');
    await connectPromise;

    // Simulate Baileys emitting QR code
    mockSocket.ev.emit('connection.update', {
      qr: '2@test-qr-code-payload-from-whatsapp'
    });

    const statusAfterQr = connectionManager.getStatus('session-1');
    expect(statusAfterQr.status).toBe('QR_REQUIRED');
    expect(statusAfterQr.hasQr).toBe(true);
    expect(statusAfterQr.qrExpiresAt).not.toBeNull();

    // Verify getQr returns valid data URL
    const qrResult = await connectionManager.getQr('session-1');
    expect(qrResult.qr).toBe('2@test-qr-code-payload-from-whatsapp');
    expect(qrResult.qrDataUrl).toMatch(/^data:image\/png;base64,/);

    // Simulate Baileys emitting connection open after user scans QR
    mockSocket.user = { id: '5491122334455:10@s.whatsapp.net', name: 'PedidoFlow Shop' };
    mockSocket.ev.emit('connection.update', { connection: 'open' });

    const statusAfterOpen = connectionManager.getStatus('session-1');
    expect(statusAfterOpen.status).toBe('CONNECTED');
    expect(statusAfterOpen.hasQr).toBe(false);
    expect(statusAfterOpen.phoneNumber).toBe('5491122334455');
    expect(statusAfterOpen.name).toBe('PedidoFlow Shop');
    expect(statusAfterOpen.connectedAt).not.toBeNull();

    // After connection, QR is no longer available
    await expect(connectionManager.getQr('session-1')).rejects.toThrow(QrNotAvailableError);
  });

  it('prevents creating duplicate sockets for in-flight requests', async () => {
    const promise1 = connectionManager.connect('session-concurrent');
    const promise2 = connectionManager.connect('session-concurrent');

    expect(promise1).toBe(promise2);
    await Promise.all([promise1, promise2]);
    expect(mockRepository.getAuthState).toHaveBeenCalledTimes(1);
  });

  it('rejects connection if session is already CONNECTED', async () => {
    await connectionManager.connect('session-connected');
    mockSocket.ev.emit('connection.update', { connection: 'open' });

    await expect(connectionManager.connect('session-connected')).rejects.toThrow(
      SessionAlreadyConnectedError
    );
  });

  it('handles temporary disconnection without removing credentials', async () => {
    await connectionManager.connect('session-temp');
    mockSocket.ev.emit('connection.update', { connection: 'open' });

    const status = await connectionManager.disconnect('session-temp');
    expect(status.status).toBe('DISCONNECTED');
    expect(mockSocket.end).toHaveBeenCalled();
    expect(mockRepository.removeCredentials).not.toHaveBeenCalled();
  });

  it('handles permanent logout by calling socket logout and removing credentials', async () => {
    await connectionManager.connect('session-logout');
    mockSocket.ev.emit('connection.update', { connection: 'open' });

    const status = await connectionManager.logout('session-logout');
    expect(status.status).toBe('LOGGED_OUT');
    expect(mockSocket.logout).toHaveBeenCalled();
    expect(mockRepository.removeCredentials).toHaveBeenCalledWith('session-logout');
  });

  it('detects remote logout by WhatsApp and removes credentials automatically', async () => {
    await connectionManager.connect('session-remote-logout');
    mockSocket.ev.emit('connection.update', { connection: 'open' });

    // Simulate remote logout event from Baileys
    const loggedOutBoom = new Boom('Connection logged out', {
      statusCode: DisconnectReason.loggedOut
    });
    mockSocket.ev.emit('connection.update', {
      connection: 'close',
      lastDisconnect: { error: loggedOutBoom, date: new Date() }
    });

    const status = connectionManager.getStatus('session-remote-logout');
    expect(status.status).toBe('LOGGED_OUT');
    expect(mockRepository.removeCredentials).toHaveBeenCalledWith('session-remote-logout');
  });

  it('throws QrExpiredError if the QR code timestamp has passed', async () => {
    await connectionManager.connect('session-expired-qr');
    mockSocket.ev.emit('connection.update', { qr: 'expired-qr-payload' });

    // Mock Date.now to simulate elapsed time beyond validity
    const realNow = Date.now;
    try {
      Date.now = () => realNow() + 120 * 1000;
      await expect(connectionManager.getQr('session-expired-qr')).rejects.toThrow(QrExpiredError);
    } finally {
      Date.now = realNow;
    }
  });
});
