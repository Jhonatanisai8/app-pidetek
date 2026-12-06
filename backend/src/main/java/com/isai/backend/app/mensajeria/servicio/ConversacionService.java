package com.isai.backend.app.mensajeria.servicio;

import com.isai.backend.app.mensajeria.dto.AdjuntoRecibidoEvento;
import com.isai.backend.app.mensajeria.dto.ArchivoAdjuntoDto;
import com.isai.backend.app.mensajeria.dto.ConversacionResumenDto;
import com.isai.backend.app.mensajeria.dto.MensajeDetalleDto;
import com.isai.backend.app.mensajeria.modelo.*;
import com.isai.backend.app.mensajeria.repositorio.*;
import com.isai.backend.app.webhook.MensajeWhatsAppDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class ConversacionService {

    private static final Logger log = LoggerFactory.getLogger(ConversacionService.class);

    private final SesionWhatsAppRepository sesionRepository;
    private final ContactoRepository contactoRepository;
    private final ConversacionRepository conversacionRepository;
    private final MensajeRepository mensajeRepository;
    private final ArchivoAdjuntoRepository archivoAdjuntoRepository;
    private final ApplicationEventPublisher publicadorEventos;

    public ConversacionService(
            SesionWhatsAppRepository sesionRepository,
            ContactoRepository contactoRepository,
            ConversacionRepository conversacionRepository,
            MensajeRepository mensajeRepository,
            ArchivoAdjuntoRepository archivoAdjuntoRepository,
            ApplicationEventPublisher publicadorEventos
    ) {
        this.sesionRepository = sesionRepository;
        this.contactoRepository = contactoRepository;
        this.conversacionRepository = conversacionRepository;
        this.mensajeRepository = mensajeRepository;
        this.archivoAdjuntoRepository = archivoAdjuntoRepository;
        this.publicadorEventos = publicadorEventos;
    }

    /**
     * Guarda o actualiza un mensaje entrante o saliente de WhatsApp en la base de datos
     */
    @Transactional
    public Mensaje procesarYGuardarMensaje(MensajeWhatsAppDto dto) {
        if (dto == null || dto.id() == null) {
            return null;
        }

        // 1. Obtener o crear la sesión de WhatsApp
        String idSesion = (dto.sesionId() != null && !dto.sesionId().isBlank())
                ? dto.sesionId()
                : "sesion-demo";
        SesionWhatsApp sesion = sesionRepository.findByIdentificadorSesion(idSesion)
                .orElseGet(() -> sesionRepository.save(
                        SesionWhatsApp.builder()
                                .identificadorSesion(idSesion)
                                .estado("CONNECTED")
                                .build()
                ));

        // 2. Determinar el JID del contacto (remitente si es entrante, destinatario si es saliente)
        String jidContacto = dto.esMio() ? dto.destinatario() : dto.remitente();
        if (jidContacto == null || jidContacto.isBlank()) {
            jidContacto = "desconocido@s.whatsapp.net";
        }

        // Extraer número limpio
        String telefonoLimpio = jidContacto.replaceAll("@.*", "").replaceAll("[^0-9]", "");

        // 3. Obtener o crear el Contacto
        String finalJid = jidContacto;
        Contacto contacto = contactoRepository.findByJid(finalJid)
                .orElseGet(() -> Contacto.builder()
                        .jid(finalJid)
                        .numeroTelefono(telefonoLimpio)
                        .nombre(dto.nombreRemitente() != null ? dto.nombreRemitente() : "+" + telefonoLimpio)
                        .build()
                );

        // Si tenemos un nombre mejor y aún no lo tenía, actualizar
        if (dto.nombreRemitente() != null && !dto.nombreRemitente().isBlank()
                && (contacto.getNombre() == null || contacto.getNombre().startsWith("+"))) {
            contacto.setNombre(dto.nombreRemitente().trim());
        }
        contactoRepository.save(contacto);

        // 4. Obtener o crear la Conversación
        Conversacion conversacion = conversacionRepository.findBySesionAndContacto(sesion, contacto)
                .orElseGet(() -> conversacionRepository.save(
                        Conversacion.builder()
                                .sesion(sesion)
                                .contacto(contacto)
                                .mensajesNoLeidos(0)
                                .estado("ACTIVA")
                                .build()
                ));

        LocalDateTime fechaHora = parsearFecha(dto.fechaHora());
        String estadoMensaje = dto.estado() != null ? dto.estado() : (dto.esMio() ? "SERVER_ACK" : "READ");

        // 5. Verificar si el mensaje ya existe (por ejemplo, actualización de acuse de recibo / visto)
        Optional<Mensaje> mensajeExistenteOpt = mensajeRepository.findByIdMensajeWhatsApp(dto.id());
        if (mensajeExistenteOpt.isPresent()) {
            Mensaje existente = mensajeExistenteOpt.get();
            existente.setEstado(estadoMensaje);
            if (dto.texto() != null && !dto.texto().isBlank()) {
                existente.setContenido(dto.texto());
            }

            // Actualizar resumen en la conversación si es el último mensaje
            conversacion.setUltimoMensajeEstado(estadoMensaje);
            conversacionRepository.save(conversacion);
            return mensajeRepository.save(existente);
        }

        // 6. Crear nuevo mensaje
        String textoContenido = dto.texto();
        if (textoContenido == null || textoContenido.isBlank()) {
            textoContenido = switch (dto.tipo() != null ? dto.tipo() : "text") {
                case "image" -> "📷 Foto";
                case "video" -> "🎥 Video";
                case "audio" -> "🎤 Mensaje de voz";
                case "document" -> "📎 " + (dto.nombreArchivo() != null ? dto.nombreArchivo() : "Documento");
                case "sticker" -> "🏷️ Sticker";
                default -> "Archivo adjunto";
            };
        }

        Mensaje nuevoMensaje = Mensaje.builder()
                .conversacion(conversacion)
                .idMensajeWhatsApp(dto.id())
                .esSaliente(dto.esMio())
                .tipo(dto.tipo() != null ? dto.tipo() : "text")
                .contenido(textoContenido)
                .estado(estadoMensaje)
                .fechaHora(fechaHora)
                .build();

        Mensaje mensajeGuardado = mensajeRepository.save(nuevoMensaje);

        // 7. Si contiene archivo adjunto / miniatura, guardarlo en archivos_adjuntos
        boolean tieneMedio = dto.urlMiniatura() != null || dto.tipoMime() != null || dto.nombreArchivo() != null
                || "image".equals(dto.tipo()) || "video".equals(dto.tipo()) || "audio".equals(dto.tipo()) || "document".equals(dto.tipo());

        if (tieneMedio) {
            String rutaDescarga = "/api/v1/whatsapp/sessions/" + sesion.getIdentificadorSesion()
                    + "/messages/" + dto.id() + "/download";

            ArchivoAdjunto adjunto = ArchivoAdjunto.builder()
                    .mensaje(mensajeGuardado)
                    .tipoMime(dto.tipoMime())
                    .nombreArchivo(dto.nombreArchivo() != null ? dto.nombreArchivo() : dto.tipo())
                    .rutaAlmacenamiento(rutaDescarga)
                    .urlMiniatura(dto.urlMiniatura())
                    .duracionSegundos(dto.duracionSegundos())
                    .build();

            archivoAdjuntoRepository.save(adjunto);

            // Descargar el archivo en alta resolución tras confirmar la transacción
            publicadorEventos.publishEvent(new AdjuntoRecibidoEvento(dto.id()));
        }

        // 8. Actualizar resumen de la conversación
        conversacion.setUltimoMensaje(textoContenido);
        conversacion.setUltimoMensajeEsSaliente(dto.esMio());
        conversacion.setUltimoMensajeEstado(estadoMensaje);
        conversacion.setFechaUltimoMensaje(fechaHora);
        if (!dto.esMio()) {
            conversacion.setMensajesNoLeidos((conversacion.getMensajesNoLeidos() == null ? 0 : conversacion.getMensajesNoLeidos()) + 1);
        }
        conversacionRepository.save(conversacion);

        log.info("Mensaje {} persistido con éxito en la BD para el contacto {}", dto.id(), contacto.getNombre());
        return mensajeGuardado;
    }

    /**
     * Lista todas las conversaciones ordenadas por la fecha del último mensaje
     */
    @Transactional(readOnly = true)
    public List<ConversacionResumenDto> listarConversaciones(String identificadorSesion) {
        List<Conversacion> lista = (identificadorSesion != null && !identificadorSesion.isBlank())
                ? conversacionRepository.listarPorIdentificadorSesion(identificadorSesion)
                : conversacionRepository.listarTodasOrdenadasPorFecha();

        return lista.stream().map(c -> new ConversacionResumenDto(
                c.getId(),
                c.getSesion().getIdentificadorSesion(),
                c.getContacto().getId(),
                c.getContacto().getJid(),
                c.getContacto().getNumeroTelefono(),
                c.getContacto().getNombre(),
                c.getContacto().getUrlFotoPerfil(),
                c.getUltimoMensaje(),
                c.getUltimoMensajeEsSaliente(),
                c.getUltimoMensajeEstado(),
                c.getMensajesNoLeidos(),
                c.getFechaUltimoMensaje(),
                c.getEstado()
        )).toList();
    }

    /**
     * Obtiene todos los mensajes de una conversación específica con sus adjuntos
     */
    @Transactional(readOnly = true)
    public List<MensajeDetalleDto> obtenerMensajesPorConversacionId(Long conversacionId) {
        List<Mensaje> mensajes = mensajeRepository.listarPorConversacionId(conversacionId);

        return mensajes.stream().map(m -> new MensajeDetalleDto(
                m.getId(),
                m.getIdMensajeWhatsApp(),
                m.getEsSaliente(),
                m.getTipo(),
                m.getContenido(),
                m.getEstado(),
                m.getFechaHora(),
                m.getArchivosAdjuntos().stream().map(a -> new ArchivoAdjuntoDto(
                        a.getId(),
                        a.getTipoMime(),
                        a.getNombreArchivo(),
                        a.getRutaAlmacenamiento(),
                        a.getUrlMiniatura(),
                        a.getTamanoBytes(),
                        a.getDuracionSegundos()
                )).toList()
        )).toList();
    }

    /**
     * Marca los mensajes de una conversación como leídos
     */
    @Transactional
    public void marcarConversacionComoLeida(Long conversacionId) {
        conversacionRepository.findById(conversacionId).ifPresent(c -> {
            c.setMensajesNoLeidos(0);
            conversacionRepository.save(c);
        });
    }

    private LocalDateTime parsearFecha(String isoString) {
        if (isoString == null || isoString.isBlank()) {
            return LocalDateTime.now();
        }
        try {
            return OffsetDateTime.parse(isoString).toLocalDateTime();
        } catch (Exception e1) {
            try {
                return LocalDateTime.parse(isoString);
            } catch (Exception e2) {
                return LocalDateTime.now();
            }
        }
    }
}
