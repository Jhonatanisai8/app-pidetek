package com.isai.backend.app.bot;

import com.isai.backend.app.configuracion.modelo.ConfiguracionNegocio;
import com.isai.backend.app.configuracion.servicio.ConfiguracionNegocioService;
import com.isai.backend.app.mensajeria.modelo.Conversacion;
import com.isai.backend.app.mensajeria.modelo.Mensaje;
import com.isai.backend.app.mensajeria.repositorio.ConversacionRepository;
import com.isai.backend.app.mensajeria.repositorio.MensajeRepository;
import com.isai.backend.app.producto.dto.ProductoDto;
import com.isai.backend.app.producto.servicio.ProductoService;
import com.isai.backend.app.webhook.MensajeWhatsAppDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class GeminiVendedorService {

    private static final Logger log = LoggerFactory.getLogger(GeminiVendedorService.class);

    private static final List<String> PALABRAS_GANCHO = List.of(
            "informacion", "información", "info", "precio", "cuanto", "cuánto",
            "cuesta", "vale", "talla", "tallas", "color", "colores",
            "stock", "disponible", "catalogo", "catálogo", "blusa", "polo",
            "jean", "jeans", "polera", "casaca", "vestido", "ropa",
            "prenda", "quiero", "busco", "tienes", "vendes", "modelo",
            "reservar", "separar", "apartar", "medio", "medios", "pago",
            "yape", "plin", "transferencia", "tienda", "recoger", "envio",
            "envío", "delivery", "comprar", "llevo", "confirmo");

    private final ProductoService productoService;
    private final WhatsAppGatewayClient clienteGateway;
    private final ConversacionRepository conversacionRepository;
    private final MensajeRepository mensajeRepository;
    private final ConfiguracionNegocioService configuracionNegocioService;
    private final RestTemplate restTemplate;

    @Value("${gemini.api.key:}")
    private String apiKey;

    @Value("${gemini.model:gemini-3.8-flash}")
    private String modelo;

    public GeminiVendedorService(
            ProductoService productoService,
            WhatsAppGatewayClient clienteGateway,
            ConversacionRepository conversacionRepository,
            MensajeRepository mensajeRepository,
            ConfiguracionNegocioService configuracionNegocioService) {
        this.productoService = productoService;
        this.clienteGateway = clienteGateway;
        this.conversacionRepository = conversacionRepository;
        this.mensajeRepository = mensajeRepository;
        this.configuracionNegocioService = configuracionNegocioService;
        this.restTemplate = new RestTemplate();
    }

    /**
     * Detecta si el mensaje entrante contiene un mensaje gancho de consulta
     * comercial
     * o menciona algún producto activo del catálogo.
     */
    @Transactional(readOnly = true)
    public boolean esMensajeGancho(MensajeWhatsAppDto mensaje) {
        if (mensaje == null || mensaje.esMio() || mensaje.texto() == null || mensaje.texto().isBlank()) {
            return false;
        }
        if (apiKey == null || apiKey.isBlank()) {
            return false;
        }

        String textoNormalizado = mensaje.texto().toLowerCase();

        // 1. Verificar palabras gancho configuradas en BD
        ConfiguracionNegocio config = configuracionNegocioService.obtenerConfiguracion();
        if (config.getPalabrasGancho() != null && !config.getPalabrasGancho().isBlank()) {
            for (String palabra : config.getPalabrasGancho().split(",")) {
                String p = palabra.trim().toLowerCase();
                if (!p.isEmpty() && textoNormalizado.contains(p)) {
                    return true;
                }
            }
        }

        // 2. Fallback con palabras gancho base
        for (String palabra : PALABRAS_GANCHO) {
            if (textoNormalizado.contains(palabra)) {
                return true;
            }
        }

        // También activar si ya existe una conversación activa reciente con este
        // contacto
        boolean tieneHistorial = !construirHistorialReciente(mensaje.remitente()).equals("Sin historial previo.");
        if (tieneHistorial) {
            return true;
        }

        // También activar si menciona el nombre de algún producto activo
        List<ProductoDto> activos = productoService.listarActivos();
        for (ProductoDto prod : activos) {
            if (prod.nombre() != null && !prod.nombre().isBlank()
                    && textoNormalizado.contains(prod.nombre().toLowerCase())) {
                return true;
            }
        }

        return false;
    }

    /**
     * Consulta el catálogo real en PostgreSQL, genera una respuesta comercial con
     * Gemini
     * y la envía automáticamente por WhatsApp.
     */
    @Transactional(readOnly = true)
    public void responderConIA(MensajeWhatsAppDto mensaje) {
        try {
            String nombreCliente = mensaje.nombreRemitente() != null && !mensaje.nombreRemitente().isBlank()
                    ? mensaje.nombreRemitente().trim()
                    : "estimado(a)";

            String catalogoTexto = construirContextoCatalogo();
            String historialTexto = construirHistorialReciente(mensaje.remitente());
            ConfiguracionNegocio config = configuracionNegocioService.obtenerConfiguracion();
            boolean esConversacionEnCurso = !historialTexto.equals("Sin historial previo.");

            String reglaSaludo = esConversacionEnCurso
                    ? "PROHIBIDO saludar (no digas 'Hola', 'Qué gusto', ni uses el nombre del cliente para saludar) porque ya están conversando. Responde directo al grano como en un chat real de WhatsApp y NO repitas el precio ni la descripción si ya se lo dijiste antes."
                    : "Saluda brevemente una sola vez de forma cálida y responde su consulta.";

            String prompt = """
                    Eres un vendedor virtual profesional, amable y natural del negocio "%s" (Rubro: %s) por WhatsApp.
                    Tu objetivo es atender al cliente usando ÚNICAMENTE la información real del catálogo y los datos del negocio proporcionados abajo.

                    DATOS DEL NEGOCIO:
                    - Dirección: %s
                    - Horario de atención: %s
                    - Medios de pago: %s
                    - Delivery / Envíos: %s
                    - Instrucciones especiales de atención: %s

                    REGLAS IMPORTANTES:
                    1. %s
                    2. Usa formato compatible con WhatsApp (*negritas*, emojis moderados). Sé breve y natural (máximo 6-8 líneas).
                    3. Mantén el contexto del producto o tema del que ya estaban hablando en el historial.
                    4. Si el producto tiene detalles (tallas, colores, material, descripción o precio) en el catálogo, menciónalos con exactitud solo cuando aporte valor.
                    5. Si el cliente pide foto, imagen o pregunta por un producto específico que tiene [TIENE_FOTO], agrega al final de tu respuesta la etiqueta exacta [FOTO_PRODUCTO: <ID>] (ejemplo: [FOTO_PRODUCTO: 1]).
                    6. Nunca inventes precios, stock ni datos que no figuren en el catálogo o en los datos del negocio.

                    CATÁLOGO ACTUAL:
                    %s

                    HISTORIAL RECIENTE DE LA CONVERSACIÓN:
                    %s

                    Nombre del cliente: %s
                    Último mensaje del cliente: "%s"
                    """
                    .formatted(
                            config.getNombreNegocio(),
                            config.getRubro(),
                            config.getDireccion(),
                            config.getHorarioAtencion(),
                            config.getMediosPago(),
                            config.getCostoDelivery(),
                            config.getInstruccionesBot(),
                            reglaSaludo,
                            catalogoTexto,
                            historialTexto,
                            nombreCliente,
                            mensaje.texto());

            String respuestaIA = llamarGemini(prompt);
            if (respuestaIA != null && !respuestaIA.isBlank()) {
                String sesionId = mensaje.sesionId() != null ? mensaje.sesionId() : "sesion-demo";
                String imageUrl = extraerUrlFotoProducto(respuestaIA);
                String textoLimpio = respuestaIA.replaceAll("\\[FOTO_PRODUCTO:\\s*\\d+\\]", "").trim();

                clienteGateway.enviarMensajeConImagen(sesionId, mensaje.remitente(), textoLimpio, imageUrl);
                log.info("✨ Respuesta de Gemini ({}) enviada a {} (conImagen={})", modelo, mensaje.remitente(),
                        imageUrl != null);
            }
        } catch (Exception e) {
            log.error("Error al procesar respuesta con Gemini AI: {}", e.getMessage(), e);
        }
    }

    private String construirContextoCatalogo() {
        List<ProductoDto> productos = productoService.listarActivos();
        if (productos.isEmpty()) {
            return "Actualmente no hay productos activos registrados en el catálogo.";
        }

        StringBuilder sb = new StringBuilder();
        for (ProductoDto p : productos) {
            sb.append("- [ID: ").append(p.id()).append("] Producto: ").append(p.nombre())
                    .append(" | Categoría: ").append(p.categoria() != null ? p.categoria() : "General")
                    .append(" | Precio: S/ ").append(p.precio())
                    .append(" | Stock: ").append(p.stock());
            if (p.imagenUrl() != null && !p.imagenUrl().isBlank()) {
                sb.append(" | [TIENE_FOTO]");
            }
            if (p.tallas() != null && !p.tallas().isBlank()) {
                sb.append(" | Tallas: ").append(p.tallas());
            }
            if (p.colores() != null && !p.colores().isBlank()) {
                sb.append(" | Colores: ").append(p.colores());
            }
            if (p.material() != null && !p.material().isBlank()) {
                sb.append(" | Material: ").append(p.material());
            }
            if (p.descripcion() != null && !p.descripcion().isBlank()) {
                sb.append(" | Descripción: ").append(p.descripcion());
            }
            sb.append("\n");
        }
        return sb.toString();
    }

    private String extraerUrlFotoProducto(String respuestaIA) {
        java.util.regex.Matcher matcher = java.util.regex.Pattern
                .compile("\\[FOTO_PRODUCTO:\\s*(\\d+)\\]")
                .matcher(respuestaIA);
        if (matcher.find()) {
            try {
                Long productoId = Long.parseLong(matcher.group(1));
                ProductoDto prod = productoService.obtenerPorId(productoId);
                if (prod.imagenUrl() != null && !prod.imagenUrl().isBlank()) {
                    if (prod.imagenUrl().startsWith("http://") || prod.imagenUrl().startsWith("https://")) {
                        return prod.imagenUrl();
                    }
                    return "http://localhost:8080" + (prod.imagenUrl().startsWith("/") ? "" : "/") + prod.imagenUrl();
                }
            } catch (Exception e) {
                log.warn("No se pudo obtener la foto del producto: {}", e.getMessage());
            }
        }
        return null;
    }

    private String construirHistorialReciente(String remitenteJid) {
        if (remitenteJid == null || remitenteJid.isBlank()) {
            return "Sin historial previo.";
        }
        return conversacionRepository.findAll().stream()
                .filter(c -> c.getContacto() != null && remitenteJid.equals(c.getContacto().getJid()))
                .findFirst()
                .map(conv -> {
                    List<Mensaje> mensajes = mensajeRepository.listarPorConversacionId(conv.getId());
                    int inicio = Math.max(0, mensajes.size() - 8);
                    StringBuilder sb = new StringBuilder();
                    for (int i = inicio; i < mensajes.size(); i++) {
                        Mensaje m = mensajes.get(i);
                        String rol = Boolean.TRUE.equals(m.getEsSaliente()) ? "Vendedor" : "Cliente";
                        if (m.getContenido() != null && !m.getContenido().isBlank()) {
                            sb.append(rol).append(": ").append(m.getContenido()).append("\n");
                        }
                    }
                    return sb.isEmpty() ? "Sin historial previo." : sb.toString();
                })
                .orElse("Sin historial previo.");
    }

    @SuppressWarnings("unchecked")
    private String llamarGemini(String prompt) {
        List<String> modelosAIntentar = List.of(modelo, "gemini-2.5-flash", "gemini-2.0-flash");
        for (String modeloActual : modelosAIntentar) {
            try {
                String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                        + modeloActual + ":generateContent?key=" + apiKey;

                Map<String, Object> body = Map.of(
                        "contents", List.of(
                                Map.of("parts", List.of(Map.of("text", prompt)))));

                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);

                HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
                ResponseEntity<Map> response = restTemplate.postForEntity(url, request, Map.class);
                String texto = extraerTextoRespuesta(response.getBody());
                if (texto != null) {
                    return texto;
                }
            } catch (org.springframework.web.client.HttpServerErrorException
                    | org.springframework.web.client.HttpClientErrorException.TooManyRequests e) {
                log.warn("Modelo {} no disponible ({}), intentando siguiente modelo...", modeloActual,
                        e.getStatusCode());
            }
        }
        return null;
    }

    private String extraerTextoRespuesta(Map<?, ?> body) {
        if (body == null) {
            return null;
        }

        Object candidatesObj = body.get("candidates");
        if (!(candidatesObj instanceof List<?> candidates) || candidates.isEmpty()) {
            return null;
        }

        Object firstCandidate = candidates.get(0);
        if (!(firstCandidate instanceof Map<?, ?> candidateMap)) {
            return null;
        }

        Object contentObj = candidateMap.get("content");
        if (!(contentObj instanceof Map<?, ?> contentMap)) {
            return null;
        }

        Object partsObj = contentMap.get("parts");
        if (!(partsObj instanceof List<?> parts) || parts.isEmpty()) {
            return null;
        }

        Object firstPart = parts.get(0);
        if (firstPart instanceof Map<?, ?> partMap && partMap.get("text") != null) {
            return partMap.get("text").toString().trim();
        }

        return null;
    }
}
