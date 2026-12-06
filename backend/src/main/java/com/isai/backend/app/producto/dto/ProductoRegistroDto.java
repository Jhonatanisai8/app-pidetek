package com.isai.backend.app.producto.dto;

import java.math.BigDecimal;

public record ProductoRegistroDto(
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
    Boolean activo
) {}
