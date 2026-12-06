package com.isai.backend.app.configuracion.servicio;

import com.isai.backend.app.configuracion.modelo.ConfiguracionNegocio;
import com.isai.backend.app.configuracion.repositorio.ConfiguracionNegocioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ConfiguracionNegocioService {

    private final ConfiguracionNegocioRepository repositorio;

    public ConfiguracionNegocioService(ConfiguracionNegocioRepository repositorio) {
        this.repositorio = repositorio;
    }

    @Transactional
    public ConfiguracionNegocio obtenerConfiguracion() {
        return repositorio.findAll().stream()
                .findFirst()
                .orElseGet(() -> repositorio.save(new ConfiguracionNegocio()));
    }

    @Transactional
    public ConfiguracionNegocio actualizarConfiguracion(ConfiguracionNegocio datos) {
        ConfiguracionNegocio actual = obtenerConfiguracion();
        if (datos.getNombreNegocio() != null && !datos.getNombreNegocio().isBlank()) {
            actual.setNombreNegocio(datos.getNombreNegocio().trim());
        }
        if (datos.getRubro() != null && !datos.getRubro().isBlank()) {
            actual.setRubro(datos.getRubro().trim());
        }
        actual.setDireccion(datos.getDireccion() != null ? datos.getDireccion().trim() : "");
        actual.setHorarioAtencion(datos.getHorarioAtencion() != null ? datos.getHorarioAtencion().trim() : "");
        actual.setMediosPago(datos.getMediosPago() != null ? datos.getMediosPago().trim() : "");
        actual.setCostoDelivery(datos.getCostoDelivery() != null ? datos.getCostoDelivery().trim() : "");
        actual.setInstruccionesBot(datos.getInstruccionesBot() != null ? datos.getInstruccionesBot().trim() : "");
        actual.setPalabrasGancho(datos.getPalabrasGancho() != null ? datos.getPalabrasGancho().trim() : "");

        return repositorio.save(actual);
    }
}
