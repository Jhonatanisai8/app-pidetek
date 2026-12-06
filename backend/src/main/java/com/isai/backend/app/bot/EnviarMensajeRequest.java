package com.isai.backend.app.bot;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record EnviarMensajeRequest(
    @JsonProperty("to")
    String destinatario,

    @JsonProperty("text")
    String texto,

    @JsonProperty("imageUrl")
    String imageUrl
) {
    public EnviarMensajeRequest(String destinatario, String texto) {
        this(destinatario, texto, null);
    }
}
