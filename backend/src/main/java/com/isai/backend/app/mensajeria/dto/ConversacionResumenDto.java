package com.isai.backend.app.mensajeria.dto;

import java.time.LocalDateTime;

public record ConversacionResumenDto(
    Long id,
    String sesionId,
    Long contactoId,
    String contactoJid,
    String contactoTelefono,
    String contactoNombre,
    String contactoFotoUrl,
    String ultimoMensaje,
    Boolean ultimoMensajeEsSaliente,
    String ultimoMensajeEstado,
    Integer mensajesNoLeidos,
    LocalDateTime fechaUltimoMensaje,
    String estado
) {}
