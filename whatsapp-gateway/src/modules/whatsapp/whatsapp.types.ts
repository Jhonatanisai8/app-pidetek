import type { AuthenticationState, WASocket } from '@whiskeysockets/baileys';

export type WhatsAppConnectionState =
  | 'DISCONNECTED'
  | 'CONNECTING'
  | 'QR_REQUIRED'
  | 'CONNECTED'
  | 'RECONNECTING'
  | 'LOGGED_OUT'
  | 'ERROR';

export interface WhatsAppSessionInfo {
  sessionId: string;
  status: WhatsAppConnectionState;
  qrCode: string | null;
  qrCodeDataUrl: string | null;
  qrExpiresAt: Date | null;
  connectedAt: Date | null;
  updatedAt: Date;
  phoneNumber: string | null;
  name: string | null;
  lastError: string | null;
  reconnectAttempts: number;
}

export interface SafeSessionStatusResponse {
  sessionId: string;
  status: WhatsAppConnectionState;
  hasQr: boolean;
  qrExpiresAt: string | null;
  connectedAt: string | null;
  updatedAt: string;
  phoneNumber: string | null;
  name: string | null;
  lastError: string | null;
}

export interface QrResponse {
  sessionId: string;
  qr: string;
  qrDataUrl: string;
  expiresAt: string;
}

export type MessageContentType =
  | 'text'
  | 'image'
  | 'video'
  | 'audio'
  | 'document'
  | 'sticker'
  | 'location'
  | 'contact'
  | 'unknown';

export type MessageReceiptStatus =
  | 'PENDING'
  | 'SERVER_ACK'
  | 'DELIVERY_ACK'
  | 'READ'
  | 'PLAYED';

export interface NormalizedMessage {
  id: string;
  sessionId: string;
  from: string;
  to: string;
  senderName: string | null;
  timestamp: string; // ISO 8601
  fromMe: boolean;
  type: MessageContentType;
  text: string | null;
  rawType: string;
  status: MessageReceiptStatus;
  thumbnailUrl?: string | null;
  mediaDuration?: number | null;
  mimetype?: string | null;
  fileName?: string | null;
}

export interface SessionAuthStateResult {
  state: AuthenticationState;
  saveCreds: () => Promise<void>;
}

export interface ISessionRepository {
  getAuthState(sessionId: string): Promise<SessionAuthStateResult>;
  hasCredentials(sessionId: string): Promise<boolean>;
  removeCredentials(sessionId: string): Promise<void>;
  listSessions(): Promise<string[]>;
}

export interface IWebhookForwarder {
  forwardMessage(message: NormalizedMessage): Promise<void>;
}

export interface SendMessageResponse {
  success: boolean;
  messageId: string;
  to: string;
  timestamp: string;
}

export type BaileysSocketInstance = WASocket;
