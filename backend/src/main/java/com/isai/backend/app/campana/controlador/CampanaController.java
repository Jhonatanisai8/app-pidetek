package com.isai.backend.app.campana.controlador;

import com.isai.backend.app.campana.dto.CampanaRegistroDto;
import com.isai.backend.app.campana.modelo.Campana;
import com.isai.backend.app.campana.servicio.CampanaService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/campanas")
public class CampanaController {

    private final CampanaService campanaService;

    public CampanaController(CampanaService campanaService) {
        this.campanaService = campanaService;
    }

    @GetMapping
    public ResponseEntity<List<Campana>> listarTodas() {
        return ResponseEntity.ok(campanaService.listarTodas());
    }

    @GetMapping("/contactos")
    public ResponseEntity<?> listarContactosDisponibles() {
        return ResponseEntity.ok(campanaService.listarContactosDisponibles());
    }

    @PostMapping
    public ResponseEntity<?> iniciarCampana(@RequestBody CampanaRegistroDto dto) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(campanaService.iniciarCampana(dto));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("mensaje", e.getMessage()));
        }
    }

    @PostMapping("/{id}/cancelar")
    public ResponseEntity<Void> cancelarCampana(@PathVariable Long id) {
        campanaService.cancelarCampana(id);
        return ResponseEntity.noContent().build();
    }
}
