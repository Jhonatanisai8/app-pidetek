package com.isai.backend.app.mensajeria.dto;

public record ArchivoAdjuntoDto(
    Long id,
    String tipoMime,
    String nombreArchivo,
    String rutaAlmacenamiento,
    String urlMiniatura,
    Long tamanoBytes,
    Integer duracionSegundos
) {}
