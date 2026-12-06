package com.isai.backend.app.mensajeria.dto;

/**
 * Datos mínimos para descargar desde el Gateway y servir el archivo multimedia de un adjunto,
 * sin depender de relaciones LAZY fuera de una transacción.
 */
public record DatosDescargaAdjuntoDto(
    Long adjuntoId,
    String rutaLocal,
    String tipoMime,
    String nombreArchivo,
    String idMensajeWhatsApp,
    String identificadorSesion
) {}
