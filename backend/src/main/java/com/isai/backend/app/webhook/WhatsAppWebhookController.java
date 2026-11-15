package com.isai.backend.app.webhook;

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

    private final PanifySalesBotService salesBotService;

    // Guarda los últimos mensajes en memoria para poder consultarlos por GET
    private final List<WhatsAppMessageDto> recentMessages = new CopyOnWriteArrayList<>();

    public WhatsAppWebhookController(PanifySalesBotService salesBotService) {
        this.salesBotService = salesBotService;
    }

    @PostMapping("/whatsapp")
    public ResponseEntity<Void> receiveWhatsAppMessage(
            @RequestHeader(value = "X-Webhook-Secret", required = false) String secret,
            @RequestBody WhatsAppMessageDto message) {

        // Agregar a la lista de mensajes recientes (máximo 50)
        recentMessages.add(0, message);
        if (recentMessages.size() > 50) {
            recentMessages.remove(recentMessages.size() - 1);
        }

        // Imprimir en consola de forma muy visual para verificar la llegada del mensaje
        System.out.println("\n========================================================");
        System.out.println("📩 ¡MENSAJE ENTRANTE DE WHATSAPP RECIBIDO EN JAVA!");
        System.out.println("--------------------------------------------------------");
        System.out.println(" Sesión ID   : " + message.sessionId());
        System.out.println(" Remitente   : " + message.from() + (message.senderName() != null ? " (" + message.senderName() + ")" : ""));
        System.out.println(" Tipo        : " + message.type());
        System.out.println(" Contenido   : " + (message.text() != null ? message.text() : "[Sin texto / Archivo adjunto]"));
        System.out.println(" Mensaje ID  : " + message.id());
        System.out.println(" Fecha/Hora  : " + message.timestamp());
        System.out.println("========================================================\n");

        log.info("Mensaje procesado con éxito en backend Java desde {}", message.from());

        // Verificar si activa la demo del Bot de Ventas de Panify
        if (salesBotService.shouldHandle(message)) {
            salesBotService.processSalesInquiry(message);
        }

        // Devolvemos 200 OK inmediatamente al Gateway para confirmar la recepción
        return ResponseEntity.ok().build();
    }

    /**
     * Endpoint GET para consultar los últimos mensajes recibidos en Java
     * GET http://localhost:8080/api/v1/webhooks/whatsapp/recent
     */
    @GetMapping("/whatsapp/recent")
    public ResponseEntity<List<WhatsAppMessageDto>> getRecentMessages() {
        return ResponseEntity.ok(recentMessages);
    }
}
