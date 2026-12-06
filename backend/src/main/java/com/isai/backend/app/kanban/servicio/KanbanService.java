package com.isai.backend.app.kanban.servicio;

import com.isai.backend.app.kanban.modelo.EtapaKanban;
import com.isai.backend.app.kanban.repositorio.EtapaKanbanRepository;
import com.isai.backend.app.mensajeria.modelo.Conversacion;
import com.isai.backend.app.mensajeria.repositorio.ConversacionRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class KanbanService implements CommandLineRunner {

    private final EtapaKanbanRepository etapaRepository;
    private final ConversacionRepository conversacionRepository;

    public KanbanService(EtapaKanbanRepository etapaRepository, ConversacionRepository conversacionRepository) {
        this.etapaRepository = etapaRepository;
        this.conversacionRepository = conversacionRepository;
    }

    @Override
    public void run(String... args) {
        if (etapaRepository.count() == 0) {
            etapaRepository.save(new EtapaKanban("Nuevo Cliente", "#3b82f6", 1));
            etapaRepository.save(new EtapaKanban("Atendido", "#f59e0b", 2));
            etapaRepository.save(new EtapaKanban("En Despacho", "#8b5cf6", 3));
            etapaRepository.save(new EtapaKanban("Cerrado", "#10b981", 4));
        }
    }

    @Transactional(readOnly = true)
    public Map<String, Object> obtenerTablero() {
        List<EtapaKanban> etapas = etapaRepository.findAllByOrderByOrdenAsc();
        Long primeraEtapaId = etapas.isEmpty() ? null : etapas.get(0).getId();

        List<Map<String, Object>> tarjetas = conversacionRepository.findAll().stream()
                .map(c -> Map.<String, Object>of(
                        "id", c.getId(),
                        "contactoNombre", c.getContacto() != null && c.getContacto().getNombre() != null
                                ? c.getContacto().getNombre() : "Cliente",
                        "contactoTelefono", c.getContacto() != null && c.getContacto().getNumeroTelefono() != null
                                ? c.getContacto().getNumeroTelefono() : "",
                        "ultimoMensaje", c.getUltimoMensaje() != null ? c.getUltimoMensaje() : "",
                        "etapaKanbanId", c.getEtapaKanbanId() != null ? c.getEtapaKanbanId() : (primeraEtapaId != null ? primeraEtapaId : 0L)
                ))
                .toList();

        return Map.of(
                "etapas", etapas,
                "tarjetas", tarjetas
        );
    }

    @Transactional
    public EtapaKanban crearEtapa(String nombre, String color) {
        if (nombre == null || nombre.isBlank()) {
            throw new IllegalArgumentException("El nombre de la etapa es obligatorio.");
        }
        int siguienteOrden = (int) etapaRepository.count() + 1;
        String colorFinal = (color != null && !color.isBlank()) ? color.trim() : "#2A2B2E";
        return etapaRepository.save(new EtapaKanban(nombre.trim(), colorFinal, siguienteOrden));
    }

    @Transactional
    public EtapaKanban actualizarEtapa(Long id, String nombre, String color) {
        EtapaKanban etapa = etapaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Etapa no encontrada."));
        if (nombre != null && !nombre.isBlank()) {
            etapa.setNombre(nombre.trim());
        }
        if (color != null && !color.isBlank()) {
            etapa.setColor(color.trim());
        }
        return etapaRepository.save(etapa);
    }

    @Transactional
    public void eliminarEtapa(Long id) {
        boolean tieneTarjetas = conversacionRepository.findAll().stream()
                .anyMatch(c -> id.equals(c.getEtapaKanbanId()));
        if (tieneTarjetas) {
            throw new IllegalStateException("No se puede eliminar la etapa porque tiene clientes asignados. Muévelos primero.");
        }
        etapaRepository.deleteById(id);
    }

    @Transactional
    public void moverConversacion(Long conversacionId, Long etapaId) {
        Conversacion conv = conversacionRepository.findById(conversacionId)
                .orElseThrow(() -> new IllegalArgumentException("Conversación no encontrada."));
        conv.setEtapaKanbanId(etapaId);
        conversacionRepository.save(conv);
    }
}
