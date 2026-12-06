package com.isai.backend.app.kanban.controlador;

import com.isai.backend.app.kanban.servicio.KanbanService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/kanban")
public class KanbanController {

    private final KanbanService kanbanService;

    public KanbanController(KanbanService kanbanService) {
        this.kanbanService = kanbanService;
    }

    public record EtapaRequest(String nombre, String color) {}
    public record MoverRequest(Long etapaId) {}

    @GetMapping("/tablero")
    public ResponseEntity<Map<String, Object>> obtenerTablero() {
        return ResponseEntity.ok(kanbanService.obtenerTablero());
    }

    @PostMapping("/etapas")
    public ResponseEntity<?> crearEtapa(@RequestBody EtapaRequest request) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(kanbanService.crearEtapa(request.nombre(), request.color()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", e.getMessage()));
        }
    }

    @PutMapping("/etapas/{id}")
    public ResponseEntity<?> actualizarEtapa(@PathVariable Long id, @RequestBody EtapaRequest request) {
        try {
            return ResponseEntity.ok(kanbanService.actualizarEtapa(id, request.nombre(), request.color()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", e.getMessage()));
        }
    }

    @DeleteMapping("/etapas/{id}")
    public ResponseEntity<?> eliminarEtapa(@PathVariable Long id) {
        try {
            kanbanService.eliminarEtapa(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("mensaje", e.getMessage()));
        }
    }

    @PatchMapping("/conversaciones/{conversacionId}/mover")
    public ResponseEntity<Void> moverConversacion(
            @PathVariable Long conversacionId,
            @RequestBody MoverRequest request
    ) {
        kanbanService.moverConversacion(conversacionId, request.etapaId());
        return ResponseEntity.noContent().build();
    }
}
