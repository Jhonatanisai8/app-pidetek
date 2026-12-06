package com.isai.backend.app.bot;

import com.fasterxml.jackson.annotation.JsonProperty;

public record EnviarMensajeResponse(
    @JsonProperty("success")
    boolean exito,

    @JsonProperty("messageId")
    String mensajeId,

    @JsonProperty("to")
    String destinatario,

    @JsonProperty("timestamp")
    String fechaHora
) {}
