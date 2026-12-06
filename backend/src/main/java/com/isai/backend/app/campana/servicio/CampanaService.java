package com.isai.backend.app.campana.servicio;

import com.isai.backend.app.bot.WhatsAppGatewayClient;
import com.isai.backend.app.campana.dto.CampanaRegistroDto;
import com.isai.backend.app.campana.modelo.Campana;
import com.isai.backend.app.campana.modelo.ListaContactos;
import com.isai.backend.app.campana.repositorio.CampanaRepository;
import com.isai.backend.app.campana.repositorio.ListaContactosRepository;
import com.isai.backend.app.mensajeria.modelo.Contacto;
import com.isai.backend.app.mensajeria.repositorio.ContactoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicBoolean;

@Service
public class CampanaService {

    private static final Logger log = LoggerFactory.getLogger(CampanaService.class);

    private final CampanaRepository campanaRepository;
    private final ContactoRepository contactoRepository;
    private final ListaContactosRepository listaContactosRepository;
    private final WhatsAppGatewayClient clienteGateway;
    private final Map<Long, AtomicBoolean> banderasCancelacion = new ConcurrentHashMap<>();

    public CampanaService(
            CampanaRepository campanaRepository,
            ContactoRepository contactoRepository,
            ListaContactosRepository listaContactosRepository,
            WhatsAppGatewayClient clienteGateway
    ) {
        this.campanaRepository = campanaRepository;
        this.contactoRepository = contactoRepository;
        this.listaContactosRepository = listaContactosRepository;
        this.clienteGateway = clienteGateway;
    }

    public List<Campana> listarTodas() {
        return campanaRepository.findAllByOrderByFechaCreacionDesc();
    }

    public List<Contacto> listarContactosDisponibles() {
        return contactoRepository.findAll().stream()
                .filter(c -> c.getJid() != null && !c.getJid().isBlank() && !c.getJid().contains("desconocido"))
                .toList();
    }

    public Campana iniciarCampana(CampanaRegistroDto dto) {
        if (dto.titulo() == null || dto.titulo().isBlank()) {
            throw new IllegalArgumentException("El título de la campaña es obligatorio.");
        }
        if (dto.mensaje() == null || dto.mensaje().isBlank()) {
            throw new IllegalArgumentException("El mensaje de la campaña es obligatorio.");
        }

        List<Contacto> contactos;
        if (dto.listaContactosId() != null) {
            ListaContactos lista = listaContactosRepository.findById(dto.listaContactosId())
                    .orElseThrow(() -> new IllegalArgumentException("Lista de contactos no encontrada."));
            contactos = lista.getContactos().stream()
                    .filter(c -> c.getJid() != null && !c.getJid().isBlank())
                    .toList();
        } else if (dto.contactoIds() != null && !dto.contactoIds().isEmpty()) {
            contactos = contactoRepository.findAllById(dto.contactoIds()).stream()
                    .filter(c -> c.getJid() != null && !c.getJid().isBlank())
                    .toList();
        } else {
            contactos = listarContactosDisponibles();
        }

        if (contactos.isEmpty()) {
            throw new IllegalStateException("Debes seleccionar al menos un contacto válido para enviar la campaña.");
        }

        int intervalo = (dto.intervaloSegundos() != null && dto.intervaloSegundos() >= 5)
                ? dto.intervaloSegundos()
                : 30;

        Campana campana = new Campana();
        campana.setTitulo(dto.titulo().trim());
        campana.setMensaje(dto.mensaje().trim());
        campana.setImagenUrl(normalizarUrlImagen(dto.imagenUrl()));
        campana.setIntervaloSegundos(intervalo);
        campana.setTotalContactos(contactos.size());
        campana.setEnviados(0);
        campana.setFallidos(0);
        campana.setEstado("EN_PROGRESO");

        Campana guardada = campanaRepository.save(campana);
        AtomicBoolean cancelada = new AtomicBoolean(false);
        banderasCancelacion.put(guardada.getId(), cancelada);

        CompletableFuture.runAsync(() -> ejecutarEnvioMasivo(guardada.getId(), contactos, cancelada));

        return guardada;
    }

    public void cancelarCampana(Long id) {
        AtomicBoolean bandera = banderasCancelacion.get(id);
        if (bandera != null) {
            bandera.set(true);
        }
        campanaRepository.findById(id).ifPresent(c -> {
            if ("EN_PROGRESO".equals(c.getEstado())) {
                c.setEstado("CANCELADA");
                c.setFechaFin(LocalDateTime.now());
                campanaRepository.save(c);
            }
        });
    }

    private void ejecutarEnvioMasivo(Long campanaId, List<Contacto> contactos, AtomicBoolean cancelada) {
        log.info("🚀 Iniciando campaña masiva #{} para {} contactos", campanaId, contactos.size());

        try {
            for (int i = 0; i < contactos.size(); i++) {
                if (cancelada.get()) {
                    log.info("🛑 Campaña #{} cancelada por el usuario.", campanaId);
                    return;
                }

                Contacto contacto = contactos.get(i);
                Campana campana = campanaRepository.findById(campanaId).orElse(null);
                if (campana == null) return;

                try {
                    clienteGateway.enviarMensajeConImagen(
                            "sesion-demo",
                            contacto.getJid(),
                            campana.getMensaje(),
                            campana.getImagenUrl()
                    );
                    campana.setEnviados(campana.getEnviados() + 1);
                } catch (Exception e) {
                    log.warn("Error enviando campaña #{} a {}: {}", campanaId, contacto.getJid(), e.getMessage());
                    campana.setFallidos(campana.getFallidos() + 1);
                }
                campanaRepository.save(campana);

                // Esperar el intervalo configurado antes del siguiente envío (excepto después del último)
                if (i < contactos.size() - 1 && !cancelada.get()) {
                    Thread.sleep(campana.getIntervaloSegundos() * 1000L);
                }
            }

            campanaRepository.findById(campanaId).ifPresent(c -> {
                if (!cancelada.get()) {
                    c.setEstado("COMPLETADA");
                    c.setFechaFin(LocalDateTime.now());
                    campanaRepository.save(c);
                }
            });
            log.info("✅ Campaña masiva #{} finalizada.", campanaId);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            banderasCancelacion.remove(campanaId);
        }
    }

    private String normalizarUrlImagen(String url) {
        if (url == null || url.isBlank()) return null;
        if (url.startsWith("http://") || url.startsWith("https://")) return url;
        return "http://localhost:8080" + (url.startsWith("/") ? "" : "/") + url;
    }
}
