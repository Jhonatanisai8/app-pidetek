package com.isai.backend.app.campana.dto;

import java.util.List;

public record CampanaRegistroDto(
    String titulo,
    String mensaje,
    String imagenUrl,
    Integer intervaloSegundos,
    Long listaContactosId,
    List<Long> contactoIds
) {}
