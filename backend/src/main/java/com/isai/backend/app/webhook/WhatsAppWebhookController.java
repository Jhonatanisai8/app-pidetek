package com.isai.backend.app.webhook;

import com.isai.backend.app.bot.GeminiVendedorService;
import com.isai.backend.app.bot.PanifySalesBotService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@RestController
@RequestMapping("/api/v1/webhooks")
public class WhatsAppWebhookController {

    private static final Logger log = LoggerFactory.getLogger(WhatsAppWebhookController.class);

    private final PanifySalesBotService servicioBotVentas;
    private final GeminiVendedorService servicioGeminiVendedor;
    private final com.isai.backend.app.mensajeria.servicio.ConversacionService conversacionService;

    // Guarda los últimos mensajes en memoria para poder consultarlos por GET
    private final List<MensajeWhatsAppDto> mensajesRecientes = new CopyOnWriteArrayList<>();

    public WhatsAppWebhookController(
            PanifySalesBotService servicioBotVentas,
            GeminiVendedorService servicioGeminiVendedor,
            com.isai.backend.app.mensajeria.servicio.ConversacionService conversacionService
    ) {
        this.servicioBotVentas = servicioBotVentas;
        this.servicioGeminiVendedor = servicioGeminiVendedor;
        this.conversacionService = conversacionService;
    }

    @PostMapping("/whatsapp")
    public ResponseEntity<Void> recibirMensajeWhatsApp(
            @RequestHeader(value = "X-Webhook-Secret", required = false) String claveSecreta,
            @RequestBody MensajeWhatsAppDto mensaje) {

        // Ignorar completamente canales de noticias, newsletters y difusiones masivas
        if (esMensajeDescartable(mensaje)) {
            log.debug("Mensaje ignorado por provenir de canal o newsletter: {}", mensaje != null ? mensaje.remitente() : "null");
            return ResponseEntity.ok().build();
        }

        // Ignorar mensajes técnicos vacíos de Baileys (tipo unknown sin texto ni multimedia)
        boolean sinTexto = mensaje.texto() == null || mensaje.texto().isBlank();
        boolean sinMultimedia = mensaje.urlMiniatura() == null && mensaje.nombreArchivo() == null;
        if ("unknown".equalsIgnoreCase(mensaje.tipo()) && sinTexto && sinMultimedia) {
            return ResponseEntity.ok().build();
        }

        // Si el mensaje ya existe en la lista, actualizarlo (por ejemplo, cambio de estado SERVER_ACK -> DELIVERY_ACK -> READ)
        int indexExistente = -1;
        for (int i = 0; i < mensajesRecientes.size(); i++) {
            if (mensajesRecientes.get(i).id() != null && mensajesRecientes.get(i).id().equals(mensaje.id())) {
                indexExistente = i;
                break;
            }
        }

        if (indexExistente >= 0) {
            mensajesRecientes.set(indexExistente, mensaje);
        } else {
            mensajesRecientes.add(0, mensaje);
            if (mensajesRecientes.size() > 50) {
                mensajesRecientes.remove(mensajesRecientes.size() - 1);
            }
        }

        // Imprimir en consola de forma muy visual para verificar la llegada del mensaje
        System.out.println("\n========================================================");
        if (mensaje.esMio()) {
            System.out.println("📤 ¡MENSAJE ENVIADO DESDE EL MÓVIL / SISTEMA (OUTGOING)!");
        } else {
            System.out.println("📩 ¡MENSAJE ENTRANTE DE WHATSAPP RECIBIDO EN JAVA!");
        }
        System.out.println("--------------------------------------------------------");
        System.out.println(" Sesión ID   : " + mensaje.sesionId());
        System.out.println(" Chat/Contacto: " + mensaje.remitente() + (mensaje.nombreRemitente() != null ? " (" + mensaje.nombreRemitente() + ")" : ""));
        System.out.println(" Tipo        : " + mensaje.tipo());
        System.out.println(" Contenido   : " + (mensaje.texto() != null ? mensaje.texto() : "[Sin texto / Archivo adjunto]"));
        System.out.println(" Mensaje ID  : " + mensaje.id());
        System.out.println(" Fecha/Hora  : " + mensaje.fechaHora());
        System.out.println("========================================================\n");

        log.info("Mensaje procesado con éxito en backend Java desde {}", mensaje.remitente());

        // 1. Persistir el mensaje, contacto, conversación y archivos adjuntos en PostgreSQL
        try {
            conversacionService.procesarYGuardarMensaje(mensaje);
        } catch (Exception e) {
            log.error("Error al persistir mensaje en la base de datos: {}", e.getMessage(), e);
        }

        // 2. Verificar si activa la demo del Bot de Ventas de Panify o el Vendedor IA con Gemini
        if (indexExistente < 0) {
            if (servicioBotVentas.debeProcesar(mensaje)) {
                servicioBotVentas.procesarConsultaVentas(mensaje);
            } else if (servicioGeminiVendedor.esMensajeGancho(mensaje)) {
                servicioGeminiVendedor.responderConIA(mensaje);
            }
        }

        // Devolvemos 200 OK inmediatamente al Gateway para confirmar la recepción
        return ResponseEntity.ok().build();
    }

    /**
     * Endpoint GET para consultar los últimos mensajes recibidos en Java
     * GET http://localhost:8080/api/v1/webhooks/whatsapp/recent
     */
    @GetMapping("/whatsapp/recent")
    public ResponseEntity<List<MensajeWhatsAppDto>> obtenerMensajesRecientes() {
        mensajesRecientes.removeIf(this::esMensajeDescartable);
        return ResponseEntity.ok(mensajesRecientes);
    }

    /**
     * Valida si un mensaje proviene de un canal/newsletter o difusión masiva no deseada
     */
    private boolean esMensajeDescartable(MensajeWhatsAppDto mensaje) {
        if (mensaje == null || mensaje.remitente() == null) {
            return true;
        }
        String remitente = mensaje.remitente().trim().toLowerCase();
        return remitente.contains("@newsletter")
                || remitente.contains("newsletter")
                || remitente.contains("@broadcast")
                || remitente.equals("status@broadcast");
    }
}
