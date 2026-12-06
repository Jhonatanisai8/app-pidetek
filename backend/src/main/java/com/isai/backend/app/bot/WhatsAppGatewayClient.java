package com.isai.backend.app.bot;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import com.isai.backend.app.mensajeria.dto.ContenidoMultimediaDto;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.Optional;

@Component
public class WhatsAppGatewayClient {

    private static final Logger log = LoggerFactory.getLogger(WhatsAppGatewayClient.class);
    private final RestClient restClient;

    public WhatsAppGatewayClient(
            @Value("${whatsapp.gateway.url:http://127.0.0.1:3000}") String urlGateway,
            @Value("${whatsapp.gateway.api-key:dev_secret_api_key_pedidoflow_12345}") String claveApi) {

        this.restClient = RestClient.builder()
                .baseUrl(urlGateway)
                .defaultHeader("x-api-key", claveApi)
                .defaultHeader("Content-Type", MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    /**
     * Descarga el archivo multimedia original (alta resolución) de un mensaje desde el Gateway.
     * Devuelve vacío si el Gateway ya no lo tiene en memoria (404) o si la descarga falla.
     */
    public Optional<ContenidoMultimediaDto> descargarMultimedia(String sesionId, String idMensaje) {
        try {
            ResponseEntity<byte[]> respuesta = restClient.get()
                    .uri("/api/v1/whatsapp/sessions/{sessionId}/messages/{messageId}/download", sesionId, idMensaje)
                    .accept(MediaType.ALL)
                    .retrieve()
                    .toEntity(byte[].class);

            byte[] contenido = respuesta.getBody();
            if (contenido == null || contenido.length == 0) {
                return Optional.empty();
            }
            MediaType tipo = respuesta.getHeaders().getContentType();
            return Optional.of(new ContenidoMultimediaDto(contenido, tipo != null ? tipo.toString() : null));
        } catch (HttpClientErrorException.NotFound e) {
            log.debug("El Gateway ya no tiene el multimedia del mensaje [{}]", idMensaje);
            return Optional.empty();
        } catch (RestClientException e) {
            log.warn("No se pudo descargar el multimedia del mensaje [{}]: {}", idMensaje, e.getMessage());
            return Optional.empty();
        }
    }

    /**
     * Envía un mensaje de texto saliente a través del Gateway de Baileys
     */
    public EnviarMensajeResponse enviarMensajeTexto(String sesionId, String destinatario, String texto) {
        return enviarMensajeConImagen(sesionId, destinatario, texto, null);
    }

    /**
     * Envía un mensaje con imagen (opcional) y texto/caption a través del Gateway de Baileys
     */
    public EnviarMensajeResponse enviarMensajeConImagen(String sesionId, String destinatario, String texto, String imageUrl) {
        log.info("Enviando mensaje WhatsApp a [{}] a través de sesión [{}] (conImagen={})", destinatario, sesionId, imageUrl != null);

        return restClient.post()
                .uri("/api/v1/whatsapp/sessions/{sessionId}/send-message", sesionId)
                .body(new EnviarMensajeRequest(destinatario, texto, imageUrl))
                .retrieve()
                .body(EnviarMensajeResponse.class);
    }
}
