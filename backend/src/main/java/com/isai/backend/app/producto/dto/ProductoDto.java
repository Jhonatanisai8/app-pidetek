package com.isai.backend.app.producto.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ProductoDto(
    Long id,
    String nombre,
    String descripcion,
    String codigo,
    BigDecimal precio,
    Integer stock,
    String categoria,
    String tallas,
    String colores,
    String material,
    String imagenUrl,
    Boolean activo,
    LocalDateTime fechaCreacion,
    LocalDateTime fechaActualizacion
) {}
