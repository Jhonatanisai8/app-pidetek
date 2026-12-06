package com.isai.backend.app.mensajeria.dto;

/**
 * Contenido binario de un archivo multimedia junto con su tipo MIME.
 */
public record ContenidoMultimediaDto(byte[] contenido, String tipoMime) {}
