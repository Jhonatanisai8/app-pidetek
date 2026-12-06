package com.isai.backend.app.mensajeria.dto;

/**
 * Evento publicado cuando se persiste un mensaje de WhatsApp con archivo multimedia.
 * Dispara la descarga en alta resolución desde el Gateway una vez confirmada la transacción.
 */
public record AdjuntoRecibidoEvento(String idMensajeWhatsApp) {}
