package com.isai.backend.app.mensajeria.controlador;

import com.isai.backend.app.mensajeria.modelo.Contacto;
import com.isai.backend.app.mensajeria.servicio.ContactoService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/contactos")
public class ContactoController {

    private final ContactoService contactoService;

    public ContactoController(ContactoService contactoService) {
        this.contactoService = contactoService;
    }

    public record CrearContactoRequest(String nombre, String numeroTelefono) {}
    public record ActualizarContactoRequest(String nombre) {}

    @GetMapping
    public ResponseEntity<List<Contacto>> listarTodos() {
        return ResponseEntity.ok(contactoService.listarTodos());
    }

    @PostMapping
    public ResponseEntity<?> crearContacto(@RequestBody CrearContactoRequest request) {
        try {
            Contacto creado = contactoService.crearContacto(request.nombre(), request.numeroTelefono());
            return ResponseEntity.status(HttpStatus.CREATED).body(creado);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("mensaje", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarNombre(
            @PathVariable Long id,
            @RequestBody ActualizarContactoRequest request
    ) {
        try {
            return ResponseEntity.ok(contactoService.actualizarNombre(id, request.nombre()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", e.getMessage()));
        }
    }

    @GetMapping("/exportar-excel")
    public ResponseEntity<byte[]> exportarExcel() throws IOException {
        byte[] archivoExcel = contactoService.exportarExcel();

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"contactos-vendebot.xlsx\"")
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(archivoExcel);
    }
}
