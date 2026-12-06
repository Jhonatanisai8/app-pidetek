package com.isai.backend.app.producto.dto;

import java.time.LocalDateTime;

public record CategoriaDto(
    Long id,
    String nombre,
    String descripcion,
    Boolean activo,
    long cantidadProductos,
    LocalDateTime fechaCreacion,
    LocalDateTime fechaActualizacion
) {}
