package com.isai.backend.app.bot;

public record SendMessageResponse(
    boolean success,
    String messageId,
    String to,
    String timestamp
) {}
