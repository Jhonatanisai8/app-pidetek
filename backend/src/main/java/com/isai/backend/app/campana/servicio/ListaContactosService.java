package com.isai.backend.app.campana.servicio;

import com.isai.backend.app.campana.dto.ListaContactosRegistroDto;
import com.isai.backend.app.campana.modelo.ListaContactos;
import com.isai.backend.app.campana.repositorio.ListaContactosRepository;
import com.isai.backend.app.mensajeria.modelo.Contacto;
import com.isai.backend.app.mensajeria.repositorio.ContactoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class ListaContactosService {

    private final ListaContactosRepository listaRepository;
    private final ContactoRepository contactoRepository;

    public ListaContactosService(ListaContactosRepository listaRepository, ContactoRepository contactoRepository) {
        this.listaRepository = listaRepository;
        this.contactoRepository = contactoRepository;
    }

    @Transactional(readOnly = true)
    public List<ListaContactos> listarTodas() {
        return listaRepository.findAllByOrderByFechaCreacionDesc();
    }

    @Transactional
    public ListaContactos crearLista(ListaContactosRegistroDto dto) {
        if (dto.nombre() == null || dto.nombre().isBlank()) {
            throw new IllegalArgumentException("El nombre de la lista es obligatorio.");
        }

        ListaContactos lista = new ListaContactos();
        lista.setNombre(dto.nombre().trim());
        lista.setDescripcion(dto.descripcion() != null ? dto.descripcion().trim() : null);

        if (dto.contactoIds() != null && !dto.contactoIds().isEmpty()) {
            List<Contacto> contactos = contactoRepository.findAllById(dto.contactoIds());
            lista.setContactos(new ArrayList<>(contactos));
        }

        return listaRepository.save(lista);
    }

    @Transactional
    public ListaContactos actualizarLista(Long id, ListaContactosRegistroDto dto) {
        ListaContactos lista = listaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Lista no encontrada con ID: " + id));

        if (dto.nombre() == null || dto.nombre().isBlank()) {
            throw new IllegalArgumentException("El nombre de la lista es obligatorio.");
        }

        lista.setNombre(dto.nombre().trim());
        lista.setDescripcion(dto.descripcion() != null ? dto.descripcion().trim() : null);

        if (dto.contactoIds() != null) {
            List<Contacto> contactos = contactoRepository.findAllById(dto.contactoIds());
            lista.setContactos(new ArrayList<>(contactos));
        } else {
            lista.setContactos(new ArrayList<>());
        }

        return listaRepository.save(lista);
    }

    @Transactional
    public void eliminarLista(Long id) {
        listaRepository.deleteById(id);
    }
}
