package com.isai.backend.app.mensajeria.controlador;

import com.isai.backend.app.mensajeria.dto.ConversacionResumenDto;
import com.isai.backend.app.mensajeria.dto.MensajeDetalleDto;
import com.isai.backend.app.mensajeria.servicio.ConversacionService;
import com.isai.backend.app.mensajeria.servicio.MultimediaMensajeService;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.InvalidMediaTypeException;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/v1/conversaciones")
public class ConversacionController {

    private final ConversacionService conversacionService;
    private final MultimediaMensajeService multimediaMensajeService;

    public ConversacionController(
            ConversacionService conversacionService,
            MultimediaMensajeService multimediaMensajeService
    ) {
        this.conversacionService = conversacionService;
        this.multimediaMensajeService = multimediaMensajeService;
    }

    /**
     * Sirve el archivo multimedia en alta resolución (foto, video, audio, documento) de un mensaje.
     * Si aún no está en disco, intenta descargarlo del Gateway en ese momento.
     * GET /api/v1/conversaciones/mensajes/{idMensajeWhatsApp}/multimedia
     */
    @GetMapping("/mensajes/{idMensajeWhatsApp}/multimedia")
    public ResponseEntity<Resource> obtenerMultimediaMensaje(
            @PathVariable("idMensajeWhatsApp") String idMensajeWhatsApp
    ) {
        return multimediaMensajeService.obtenerArchivoLocal(idMensajeWhatsApp)
                .map(archivo -> ResponseEntity.ok()
                        .contentType(convertirTipoMime(archivo.tipoMime()))
                        .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                        .header("X-Content-Type-Options", "nosniff")
                        .cacheControl(CacheControl.maxAge(30, TimeUnit.DAYS).cachePrivate())
                        .body(archivo.recurso()))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    private MediaType convertirTipoMime(String tipoMime) {
        if (tipoMime == null || tipoMime.isBlank()) {
            return MediaType.APPLICATION_OCTET_STREAM;
        }
        try {
            return MediaType.parseMediaType(tipoMime);
        } catch (InvalidMediaTypeException e) {
            return MediaType.APPLICATION_OCTET_STREAM;
        }
    }

    /**
     * Lista todas las conversaciones ordenadas por la fecha del último mensaje
     * GET /api/v1/conversaciones?sesionId=sesion-demo
     */
    @GetMapping
    public ResponseEntity<List<ConversacionResumenDto>> listarConversaciones(
            @RequestParam(value = "sesionId", required = false) String sesionId
    ) {
        return ResponseEntity.ok(conversacionService.listarConversaciones(sesionId));
    }

    /**
     * Obtiene los mensajes ordenados cronológicamente de una conversación
     * GET /api/v1/conversaciones/{id}/mensajes
     */
    @GetMapping("/{id}/mensajes")
    public ResponseEntity<List<MensajeDetalleDto>> obtenerMensajesPorConversacion(
            @PathVariable("id") Long id
    ) {
        return ResponseEntity.ok(conversacionService.obtenerMensajesPorConversacionId(id));
    }

    /**
     * Marca los mensajes de una conversación como leídos
     * PUT /api/v1/conversaciones/{id}/leida
     */
    @PutMapping("/{id}/leida")
    public ResponseEntity<Void> marcarConversacionComoLeida(
            @PathVariable("id") Long id
    ) {
        conversacionService.marcarConversacionComoLeida(id);
        return ResponseEntity.ok().build();
    }
}
