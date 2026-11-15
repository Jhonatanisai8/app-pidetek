package com.isai.backend.app.webhook;

/**
 * DTO que representa el mensaje estructurado que envía el Gateway de WhatsApp (Node.js)
 */
public record WhatsAppMessageDto(
    String id,
    String sessionId,
    String from,
    String to,
    String senderName,
    String timestamp,
    boolean fromMe,
    String type,
    String text,
    String rawType
) {}
