package com.isai.backend.app.mensajeria.dto;

import java.time.LocalDateTime;
import java.util.List;

public record MensajeDetalleDto(
    Long id,
    String idMensajeWhatsApp,
    Boolean esSaliente,
    String tipo,
    String contenido,
    String estado,
    LocalDateTime fechaHora,
    List<ArchivoAdjuntoDto> archivosAdjuntos
) {}
