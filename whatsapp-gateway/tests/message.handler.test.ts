import type { proto } from '@whiskeysockets/baileys';
import { describe, expect, it, vi } from 'vitest';
import { MessageHandler } from '../src/modules/whatsapp/message.handler.js';
import type { IWebhookForwarder } from '../src/modules/whatsapp/whatsapp.types.js';

describe('MessageHandler Normalization and Deduplication', () => {
  it('normalizes a standard text conversation message', () => {
    const handler = new MessageHandler();
    const rawMessage: proto.IWebMessageInfo = {
      key: {
        id: 'msg-001',
        remoteJid: '5491122334455@s.whatsapp.net',
        fromMe: false
      },
      pushName: 'Juan Perez',
      messageTimestamp: 1700000000,
      message: {
        conversation: 'Hola, quiero hacer un pedido'
      }
    };

    const normalized = handler.normalizeMessage('session-1', rawMessage);
    expect(normalized).not.toBeNull();
    expect(normalized?.id).toBe('msg-001');
    expect(normalized?.sessionId).toBe('session-1');
    expect(normalized?.from).toBe('5491122334455');
    expect(normalized?.senderName).toBe('Juan Perez');
    expect(normalized?.type).toBe('text');
    expect(normalized?.text).toBe('Hola, quiero hacer un pedido');
    expect(normalized?.fromMe).toBe(false);
  });

  it('normalizes an extended text message with formatting or link previews', () => {
    const handler = new MessageHandler();
    const rawMessage: proto.IWebMessageInfo = {
      key: {
        id: 'msg-002',
        remoteJid: '5491199887766@s.whatsapp.net',
        fromMe: false
      },
      message: {
        extendedTextMessage: {
          text: 'Texto con enlace https://pedidoflow.com'
        }
      }
    };

    const normalized = handler.normalizeMessage('session-1', rawMessage);
    expect(normalized?.type).toBe('text');
    expect(normalized?.text).toBe('Texto con enlace https://pedidoflow.com');
  });

  it('normalizes image messages with captions and document messages', () => {
    const handler = new MessageHandler();
    const rawImageMessage: proto.IWebMessageInfo = {
      key: {
        id: 'msg-003',
        remoteJid: '5491122334455@s.whatsapp.net',
        fromMe: false
      },
      message: {
        imageMessage: {
          caption: 'Comprobante de pago adjunto',
          mimetype: 'image/jpeg'
        }
      }
    };

    const normalizedImage = handler.normalizeMessage('session-1', rawImageMessage);
    expect(normalizedImage?.type).toBe('image');
    expect(normalizedImage?.text).toBe('Comprobante de pago adjunto');

    const rawDocMessage: proto.IWebMessageInfo = {
      key: {
        id: 'msg-004',
        remoteJid: '5491122334455@s.whatsapp.net',
        fromMe: false
      },
      message: {
        documentMessage: {
          fileName: 'recibo.pdf',
          mimetype: 'application/pdf'
        }
      }
    };

    const normalizedDoc = handler.normalizeMessage('session-1', rawDocMessage);
    expect(normalizedDoc?.type).toBe('document');
    expect(normalizedDoc?.text).toBe('recibo.pdf');
  });

  it('unwraps ephemeral messages', () => {
    const handler = new MessageHandler();
    const rawEphemeralMessage: proto.IWebMessageInfo = {
      key: {
        id: 'msg-005',
        remoteJid: '5491122334455@s.whatsapp.net',
        fromMe: false
      },
      message: {
        ephemeralMessage: {
          message: {
            conversation: 'Mensaje temporal recibido'
          }
        }
      }
    };

    const normalized = handler.normalizeMessage('session-1', rawEphemeralMessage);
    expect(normalized?.type).toBe('text');
    expect(normalized?.text).toBe('Mensaje temporal recibido');
  });

  it('ignores outgoing messages (fromMe: true) and deduplicates repeat messages', async () => {
    const mockForwarder: IWebhookForwarder = {
      forwardMessage: vi.fn().mockResolvedValue(undefined)
    };

    const handler = new MessageHandler(mockForwarder);

    const incomingMsg: proto.IWebMessageInfo = {
      key: {
        id: 'unique-msg-id-100',
        remoteJid: '5491122334455@s.whatsapp.net',
        fromMe: false
      },
      message: {
        conversation: 'Mensaje entrante'
      }
    };

    const outgoingMsg: proto.IWebMessageInfo = {
      key: {
        id: 'outgoing-msg-200',
        remoteJid: '5491122334455@s.whatsapp.net',
        fromMe: true
      },
      message: {
        conversation: 'Mensaje saliente de mi cuenta'
      }
    };

    // First delivery
    const result1 = await handler.handleMessagesUpsert('session-1', {
      type: 'notify',
      messages: [incomingMsg, outgoingMsg]
    });

    expect(result1).toHaveLength(1);
    expect(result1[0]?.id).toBe('unique-msg-id-100');
    expect(mockForwarder.forwardMessage).toHaveBeenCalledTimes(1);

    // Duplicate delivery of same message ID
    const result2 = await handler.handleMessagesUpsert('session-1', {
      type: 'notify',
      messages: [incomingMsg]
    });

    expect(result2).toHaveLength(0);
    // forwardMessage should still only have been called once
    expect(mockForwarder.forwardMessage).toHaveBeenCalledTimes(1);
  });

  it('ignores non-notify upsert events (e.g. background history syncs)', async () => {
    const mockForwarder: IWebhookForwarder = {
      forwardMessage: vi.fn().mockResolvedValue(undefined)
    };
    const handler = new MessageHandler(mockForwarder);

    const result = await handler.handleMessagesUpsert('session-1', {
      type: 'append',
      messages: [
        {
          key: { id: 'old-history-id', remoteJid: '123@s.whatsapp.net', fromMe: false },
          message: { conversation: 'old' }
        }
      ]
    });

    expect(result).toHaveLength(0);
    expect(mockForwarder.forwardMessage).not.toHaveBeenCalled();
  });
});
