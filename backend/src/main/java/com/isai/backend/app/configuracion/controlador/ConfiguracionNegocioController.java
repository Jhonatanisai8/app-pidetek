package com.isai.backend.app.configuracion.controlador;

import com.isai.backend.app.configuracion.modelo.ConfiguracionNegocio;
import com.isai.backend.app.configuracion.servicio.ConfiguracionNegocioService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/configuracion")
public class ConfiguracionNegocioController {

    private final ConfiguracionNegocioService service;

    public ConfiguracionNegocioController(ConfiguracionNegocioService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<ConfiguracionNegocio> obtener() {
        return ResponseEntity.ok(service.obtenerConfiguracion());
    }

    @PutMapping
    public ResponseEntity<ConfiguracionNegocio> actualizar(@RequestBody ConfiguracionNegocio datos) {
        return ResponseEntity.ok(service.actualizarConfiguracion(datos));
    }
}
