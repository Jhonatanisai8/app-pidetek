export abstract class WhatsAppGatewayError extends Error {
  public abstract readonly statusCode: number;
  public abstract readonly code: string;

  constructor(message: string) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class SessionNotFoundError extends WhatsAppGatewayError {
  public readonly statusCode = 404;
  public readonly code = 'SESSION_NOT_FOUND';

  constructor(sessionId: string) {
    super(`Session '${sessionId}' was not found`);
  }
}

export class SessionAlreadyConnectingError extends WhatsAppGatewayError {
  public readonly statusCode = 409;
  public readonly code = 'SESSION_ALREADY_CONNECTING';

  constructor(sessionId: string) {
    super(`Session '${sessionId}' is already connecting or generating QR`);
  }
}

export class SessionAlreadyConnectedError extends WhatsAppGatewayError {
  public readonly statusCode = 409;
  public readonly code = 'SESSION_ALREADY_CONNECTED';

  constructor(sessionId: string) {
    super(`Session '${sessionId}' is already actively connected`);
  }
}

export class QrNotAvailableError extends WhatsAppGatewayError {
  public readonly statusCode = 404;
  public readonly code = 'QR_NOT_AVAILABLE';

  constructor(sessionId: string, reason = 'No QR code available or session is already connected') {
    super(`QR code not available for session '${sessionId}': ${reason}`);
  }
}

export class QrExpiredError extends WhatsAppGatewayError {
  public readonly statusCode = 410;
  public readonly code = 'QR_EXPIRED';

  constructor(sessionId: string) {
    super(`QR code for session '${sessionId}' has expired`);
  }
}

export class InvalidSessionIdError extends WhatsAppGatewayError {
  public readonly statusCode = 400;
  public readonly code = 'INVALID_SESSION_ID';

  constructor(sessionId: string) {
    super(
      `Invalid session identifier '${sessionId}'. It must be 1-64 characters alphanumeric, hyphens, or underscores only`
    );
  }
}

export class CredentialStorageError extends WhatsAppGatewayError {
  public readonly statusCode = 500;
  public readonly code = 'CREDENTIAL_STORAGE_ERROR';

  constructor(message: string) {
    super(`Credential storage failure: ${message}`);
  }
}

export class SessionNotConnectedError extends WhatsAppGatewayError {
  public readonly statusCode = 400;
  public readonly code = 'SESSION_NOT_CONNECTED';

  constructor(sessionId: string) {
    super(`Session '${sessionId}' is not connected. Current status is not CONNECTED.`);
  }
}

