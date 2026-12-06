package com.isai.backend.app.mensajeria.servicio;

import com.isai.backend.app.mensajeria.modelo.Contacto;

import java.io.IOException;
import java.util.List;

public interface ContactoService {

    List<Contacto> listarTodos();

    Contacto crearContacto(String nombre, String numeroTelefono);

    Contacto actualizarNombre(Long id, String nombre);

    byte[] exportarExcel() throws IOException;
}
