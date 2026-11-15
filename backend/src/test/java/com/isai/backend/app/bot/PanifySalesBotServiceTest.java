package com.isai.backend.app.bot;

import com.isai.backend.app.webhook.WhatsAppMessageDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

class PanifySalesBotServiceTest {

    private WhatsAppGatewayClient gatewayClient;
    private PanifySalesBotService botService;

    @BeforeEach
    void setUp() {
        gatewayClient = Mockito.mock(WhatsAppGatewayClient.class);
        botService = new PanifySalesBotService(gatewayClient);
    }

    @Test
    void shouldRecognizeExactPanifyInquiry() {
        String inquiry = "¡Hola! Vi el sistema Panify y estoy interesado en adquirirlo e implementarlo en mi negocio/panadería. ¿Podrían brindarme información sobre los planes, costos y una demostración para mi empresa?";
        WhatsAppMessageDto msg = new WhatsAppMessageDto(
                "msg-1", "sesion-demo", "51987654321", "sesion-demo", "Carlos Panadero",
                "2026-11-03T15:00:00Z", false, "text", inquiry, "conversation"
        );

        assertTrue(botService.shouldHandle(msg));
    }

    @Test
    void shouldRecognizeGenericBakeryPlansQuestion() {
        WhatsAppMessageDto msg = new WhatsAppMessageDto(
                "msg-2", "sesion-demo", "51987654321", "sesion-demo", "María",
                "2026-11-03T15:00:00Z", false, "text", "Hola, me interesa el software para mi panadería, ¿cuáles son los precios y costos?", "conversation"
        );

        assertTrue(botService.shouldHandle(msg));
    }

    @Test
    void shouldIgnoreOutgoingMessagesAndUnrelatedMessages() {
        WhatsAppMessageDto outgoingMsg = new WhatsAppMessageDto(
                "msg-3", "sesion-demo", "51987654321", "sesion-demo", "Carlos",
                "2026-11-03T15:00:00Z", true, "text", "Mensaje sobre panify", "conversation"
        );
        assertFalse(botService.shouldHandle(outgoingMsg));

        WhatsAppMessageDto unrelatedMsg = new WhatsAppMessageDto(
                "msg-4", "sesion-demo", "51987654321", "sesion-demo", "Pedro",
                "2026-11-03T15:00:00Z", false, "text", "Hola, ¿a qué hora atienden?", "conversation"
        );
        assertFalse(botService.shouldHandle(unrelatedMsg));
    }

    @Test
    void shouldProcessAndCallGatewayToSendReply() {
        when(gatewayClient.sendTextMessage(anyString(), anyString(), anyString()))
                .thenReturn(new SendMessageResponse(true, "sent-123", "51987654321@s.whatsapp.net", "2026-11-03T15:00:00Z"));

        String inquiry = "¡Hola! Vi el sistema Panify y estoy interesado en adquirirlo e implementarlo en mi negocio/panadería. ¿Podrían brindarme información sobre los planes, costos y una demostración para mi empresa?";
        WhatsAppMessageDto msg = new WhatsAppMessageDto(
                "msg-1", "sesion-demo", "51987654321", "sesion-demo", "Carlos",
                "2026-11-03T15:00:00Z", false, "text", inquiry, "conversation"
        );

        botService.processSalesInquiry(msg);

        verify(gatewayClient, times(1)).sendTextMessage(
                eq("sesion-demo"),
                eq("51987654321"),
                argThat(text -> text.contains("Panify") && text.contains("Plan Emprendedor") && text.contains("Plan Panadería Pro"))
        );
    }
}
