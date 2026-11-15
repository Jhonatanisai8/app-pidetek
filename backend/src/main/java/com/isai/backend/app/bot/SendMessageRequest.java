package com.isai.backend.app.bot;

public record SendMessageRequest(
    String to,
    String text
) {}
