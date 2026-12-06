package com.isai.backend.app.webhook;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * DTO que representa el mensaje estructurado que envía el Gateway de WhatsApp (Node.js)
 */
public record MensajeWhatsAppDto(
    @JsonProperty("id")
    String id,

    @JsonProperty("sessionId")
    String sesionId,

    @JsonProperty("from")
    String remitente,

    @JsonProperty("to")
    String destinatario,

    @JsonProperty("senderName")
    String nombreRemitente,

    @JsonProperty("timestamp")
    String fechaHora,

    @JsonProperty("fromMe")
    boolean esMio,

    @JsonProperty("type")
    String tipo,

    @JsonProperty("text")
    String texto,

    @JsonProperty("rawType")
    String tipoOriginal,

    @JsonProperty("status")
    String estado,

    @JsonProperty("thumbnailUrl")
    String urlMiniatura,

    @JsonProperty("mediaDuration")
    Integer duracionSegundos,

    @JsonProperty("mimetype")
    String tipoMime,

    @JsonProperty("fileName")
    String nombreArchivo
) {
    /**
     * Constructor de conveniencia / retrocompatibilidad para textos simples
     */
    public MensajeWhatsAppDto(
        String id,
        String sesionId,
        String remitente,
        String destinatario,
        String nombreRemitente,
        String fechaHora,
        boolean esMio,
        String tipo,
        String texto,
        String tipoOriginal
    ) {
        this(id, sesionId, remitente, destinatario, nombreRemitente, fechaHora, esMio, tipo, texto, tipoOriginal,
             "SERVER_ACK", null, null, null, null);
    }
}
