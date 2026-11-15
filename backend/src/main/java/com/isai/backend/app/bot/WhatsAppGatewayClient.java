package com.isai.backend.app.bot;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class WhatsAppGatewayClient {

    private static final Logger log = LoggerFactory.getLogger(WhatsAppGatewayClient.class);
    private final RestClient restClient;

    public WhatsAppGatewayClient(
            @Value("${whatsapp.gateway.url:http://127.0.0.1:3000}") String gatewayUrl,
            @Value("${whatsapp.gateway.api-key:dev_secret_api_key_pedidoflow_12345}") String apiKey) {

        this.restClient = RestClient.builder()
                .baseUrl(gatewayUrl)
                .defaultHeader("x-api-key", apiKey)
                .defaultHeader("Content-Type", MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    /**
     * Envía un mensaje de texto saliente a través del Gateway de Baileys
     */
    public SendMessageResponse sendTextMessage(String sessionId, String to, String text) {
        log.info("Enviando mensaje WhatsApp a [{}] a través de sesión [{}]", to, sessionId);

        return restClient.post()
                .uri("/api/v1/whatsapp/sessions/{sessionId}/send-message", sessionId)
                .body(new SendMessageRequest(to, text))
                .retrieve()
                .body(SendMessageResponse.class);
    }
}
