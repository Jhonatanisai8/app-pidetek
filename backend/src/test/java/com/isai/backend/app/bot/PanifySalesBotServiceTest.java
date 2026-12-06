package com.isai.backend.app.bot;

import com.isai.backend.app.webhook.MensajeWhatsAppDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

class PanifySalesBotServiceTest {

    private WhatsAppGatewayClient clienteGateway;
    private PanifySalesBotService servicioBot;

    @BeforeEach
    void setUp() {
        clienteGateway = Mockito.mock(WhatsAppGatewayClient.class);
        servicioBot = new PanifySalesBotService(clienteGateway);
    }

    @Test
    void debeReconocerConsultaExactaDePanify() {
        String consulta = "¡Hola! Vi el sistema Panify y estoy interesado en adquirirlo e implementarlo en mi negocio/panadería. ¿Podrían brindarme información sobre los planes, costos y una demostración para mi empresa?";
        MensajeWhatsAppDto msg = new MensajeWhatsAppDto(
                "msg-1", "sesion-demo", "51987654321", "sesion-demo", "Carlos Panadero",
                "2026-11-03T15:00:00Z", false, "text", consulta, "conversation"
        );

        assertTrue(servicioBot.debeProcesar(msg));
    }

    @Test
    void debeReconocerPreguntaGenericaDePlanesParaPanaderia() {
        MensajeWhatsAppDto msg = new MensajeWhatsAppDto(
                "msg-2", "sesion-demo", "51987654321", "sesion-demo", "María",
                "2026-11-03T15:00:00Z", false, "text", "Hola, me interesa el software para mi panadería, ¿cuáles son los precios y costos?", "conversation"
        );

        assertTrue(servicioBot.debeProcesar(msg));
    }

    @Test
    void debeIgnorarMensajesSalientesYMensajesNoRelacionados() {
        MensajeWhatsAppDto mensajeSaliente = new MensajeWhatsAppDto(
                "msg-3", "sesion-demo", "51987654321", "sesion-demo", "Carlos",
                "2026-11-03T15:00:00Z", true, "text", "Mensaje sobre panify", "conversation"
        );
        assertFalse(servicioBot.debeProcesar(mensajeSaliente));

        MensajeWhatsAppDto mensajeNoRelacionado = new MensajeWhatsAppDto(
                "msg-4", "sesion-demo", "51987654321", "sesion-demo", "Pedro",
                "2026-11-03T15:00:00Z", false, "text", "Hola, ¿a qué hora atienden?", "conversation"
        );
        assertFalse(servicioBot.debeProcesar(mensajeNoRelacionado));
    }

    @Test
    void debeProcesarYEnviarRespuestaAlGateway() {
        when(clienteGateway.enviarMensajeTexto(anyString(), anyString(), anyString()))
                .thenReturn(new EnviarMensajeResponse(true, "sent-123", "51987654321@s.whatsapp.net", "2026-11-03T15:00:00Z"));

        String consulta = "¡Hola! Vi el sistema Panify y estoy interesado en adquirirlo e implementarlo en mi negocio/panadería. ¿Podrían brindarme información sobre los planes, costos y una demostración para mi empresa?";
        MensajeWhatsAppDto msg = new MensajeWhatsAppDto(
                "msg-1", "sesion-demo", "51987654321", "sesion-demo", "Carlos",
                "2026-11-03T15:00:00Z", false, "text", consulta, "conversation"
        );

        servicioBot.procesarConsultaVentas(msg);

        verify(clienteGateway, times(1)).enviarMensajeTexto(
                eq("sesion-demo"),
                eq("51987654321"),
                argThat(texto -> texto.contains("Panify") && texto.contains("Plan Emprendedor") && texto.contains("Plan Panadería Pro"))
        );
    }
}
