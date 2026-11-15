package com.isai.backend.app.bot;

import com.isai.backend.app.webhook.WhatsAppMessageDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class PanifySalesBotService {

    private static final Logger log = LoggerFactory.getLogger(PanifySalesBotService.class);
    private final WhatsAppGatewayClient gatewayClient;

    public PanifySalesBotService(WhatsAppGatewayClient gatewayClient) {
        this.gatewayClient = gatewayClient;
    }

    /**
     * Determina si el mensaje entrante debe ser atendido por el bot de ventas de Panify
     */
    public boolean shouldHandle(WhatsAppMessageDto message) {
        if (message.fromMe() || message.text() == null || message.text().isBlank()) {
            return false;
        }

        String normalized = message.text().toLowerCase();

        // Coincide si menciona Panify, o si pregunta por panadería con planes, demo o precios
        boolean mentionsPanify = normalized.contains("panify");
        boolean mentionsBakery = normalized.contains("panader") || normalized.contains("panificadora") || normalized.contains("pasteler");
        boolean asksForInfo = normalized.contains("plan") || normalized.contains("costo") || normalized.contains("precio")
                || normalized.contains("demo") || normalized.contains("adquirir") || normalized.contains("informacion") || normalized.contains("información");

        return mentionsPanify || (mentionsBakery && asksForInfo);
    }

    /**
     * Procesa el mensaje del cliente y responde automáticamente como vendedor real
     */
    public void processSalesInquiry(WhatsAppMessageDto message) {
        String senderName = message.senderName() != null && !message.senderName().isBlank()
                ? message.senderName().trim()
                : "amigo emprendedor";

        log.info("🤖 Panify Sales Bot activado para cliente: {} ({})", senderName, message.from());

        // Respuesta comercial profesional, cálida y orientada a cerrar la venta/demo
        String salesReply = """
                🍞 ¡Hola, %s! Qué gusto saludarte. Bienvenido a *Panify* 🥖✨

                Me alegra mucho que nos contactes para dar el siguiente paso en la gestión de tu panadería/pastelería. Te cuento que *Panify* es el sistema especializado en negocios de panificación que te ayuda a:
                • Controlar recetas e insumos exactos (harina, levadura, manteca, etc.).
                • Calcular costos de producción y mermas por turno.
                • Punto de Venta (POS) rápido para mostrador con boletas y facturas electrónicas.
                • Control de pedidos personalizados (tortas, bocaditos, catering).

                Actualmente contamos con 3 planes adaptados a cada etapa de tu negocio:

                📌 *1. Plan Emprendedor (S/ 79 / mes)*
                ✓ Punto de venta (POS) para mostrador con tickets rápidos.
                ✓ Boletas y Facturas electrónicas ilimitadas (SUNAT).
                ✓ Arqueo de caja diario y control de stock de vitrina.

                🌟 *2. Plan Panadería Pro (S/ 149 / mes) — [El más recomendado]*
                ✓ Todo lo del Plan Emprendedor.
                ✓ *Control de Producción & Fichas Técnicas:* Costeo automático de cada receta.
                ✓ Control de mermas y rendimiento de masas por horneada.
                ✓ Gestión de pedidos anticipados con calendario de entregas.
                ✓ Reportes de rentabilidad en tiempo real.

                🚀 *3. Plan Cadena / Multisede (S/ 249 / mes)*
                ✓ Múltiples sucursales y planta central de producción.
                ✓ Traslados de mercadería interna y compras a proveedores.
                ✓ Usuarios ilimitados con roles y permisos específicos.

                🎁 *¿Te gustaría ver el sistema funcionando en vivo con un asesor?*
                Podemos agendar una **demostración guiada de 15 minutos por videollamada** totalmente gratis y sin compromiso, para mostrarte exactamente cómo aplicarías *Panify* en tu negocio.

                ¿Para cuántos locales o sucursales lo estás evaluando y en qué ciudad te encuentras? Así te asigno un asesor comercial de inmediato. 🥐🤝
                """.formatted(senderName);

        try {
            SendMessageResponse response = gatewayClient.sendTextMessage(
                    message.sessionId(),
                    message.from(),
                    salesReply
            );
            log.info("✅ Respuesta del bot enviada con éxito a {}. ID de mensaje: {}", message.from(), response.messageId());
        } catch (Exception e) {
            log.error("❌ Error al enviar respuesta automática a través del Gateway: {}", e.getMessage(), e);
        }
    }
}
