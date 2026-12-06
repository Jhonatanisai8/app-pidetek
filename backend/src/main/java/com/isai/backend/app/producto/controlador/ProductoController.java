package com.isai.backend.app.producto.controlador;

import com.isai.backend.app.producto.dto.ProductoDto;
import com.isai.backend.app.producto.dto.ProductoRegistroDto;
import com.isai.backend.app.producto.servicio.AlmacenamientoArchivoService;
import com.isai.backend.app.producto.servicio.ProductoService;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/productos")
public class ProductoController {

    private final ProductoService productoService;
    private final AlmacenamientoArchivoService almacenamientoArchivoService;

    public ProductoController(ProductoService productoService, AlmacenamientoArchivoService almacenamientoArchivoService) {
        this.productoService = productoService;
        this.almacenamientoArchivoService = almacenamientoArchivoService;
    }

    @GetMapping
    public ResponseEntity<List<ProductoDto>> listarTodos() {
        return ResponseEntity.ok(productoService.listarTodos());
    }

    @GetMapping("/activos")
    public ResponseEntity<List<ProductoDto>> listarActivos() {
        return ResponseEntity.ok(productoService.listarActivos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductoDto> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(productoService.obtenerPorId(id));
    }

    @PostMapping
    public ResponseEntity<ProductoDto> registrarProducto(@RequestBody ProductoRegistroDto dto) {
        ProductoDto nuevo = productoService.registrarProducto(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(nuevo);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductoDto> actualizarProducto(@PathVariable Long id, @RequestBody ProductoRegistroDto dto) {
        return ResponseEntity.ok(productoService.actualizarProducto(id, dto));
    }

    @PatchMapping("/{id}/estado")
    public ResponseEntity<Void> cambiarEstado(@PathVariable Long id, @RequestParam boolean activo) {
        productoService.cambiarEstadoActivo(id, activo);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarProducto(@PathVariable Long id) {
        productoService.eliminarProducto(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Endpoint para subir la foto del producto a la carpeta uploads
     */
    @PostMapping(value = "/subir-imagen", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> subirImagen(@RequestParam("archivo") MultipartFile archivo) {
        String urlImagen = almacenamientoArchivoService.guardarArchivo(archivo);
        return ResponseEntity.ok(Map.of("url", urlImagen));
    }

    /**
     * Endpoint para servir estáticamente las imágenes guardadas en uploads
     */
    @GetMapping("/uploads/{nombreArchivo:.+}")
    public ResponseEntity<Resource> servirArchivo(@PathVariable String nombreArchivo) {
        Resource recurso = almacenamientoArchivoService.cargarComoRecurso(nombreArchivo);
        String contentType = "application/octet-stream";
        try {
            contentType = Files.probeContentType(recurso.getFile().toPath());
        } catch (IOException ignored) {}

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + recurso.getFilename() + "\"")
                .body(recurso);
    }
}
