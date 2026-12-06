package com.isai.backend.app.campana.controlador;

import com.isai.backend.app.campana.dto.ListaContactosRegistroDto;
import com.isai.backend.app.campana.modelo.ListaContactos;
import com.isai.backend.app.campana.servicio.ListaContactosService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/listas-contactos")
public class ListaContactosController {

    private final ListaContactosService listaService;

    public ListaContactosController(ListaContactosService listaService) {
        this.listaService = listaService;
    }

    @GetMapping
    public ResponseEntity<List<ListaContactos>> listarTodas() {
        return ResponseEntity.ok(listaService.listarTodas());
    }

    @PostMapping
    public ResponseEntity<?> crearLista(@RequestBody ListaContactosRegistroDto dto) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(listaService.crearLista(dto));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarLista(@PathVariable Long id, @RequestBody ListaContactosRegistroDto dto) {
        try {
            return ResponseEntity.ok(listaService.actualizarLista(id, dto));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarLista(@PathVariable Long id) {
        listaService.eliminarLista(id);
        return ResponseEntity.noContent().build();
    }
}
