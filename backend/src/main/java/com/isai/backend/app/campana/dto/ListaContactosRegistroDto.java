package com.isai.backend.app.campana.dto;

import java.util.List;

public record ListaContactosRegistroDto(
    String nombre,
    String descripcion,
    List<Long> contactoIds
) {}
