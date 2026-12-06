package com.isai.backend.app.producto.servicio;

import com.isai.backend.app.producto.dto.CategoriaDto;
import com.isai.backend.app.producto.dto.CategoriaRegistroDto;
import com.isai.backend.app.producto.modelo.Categoria;
import com.isai.backend.app.producto.repositorio.CategoriaRepository;
import com.isai.backend.app.producto.repositorio.ProductoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;

    public CategoriaService(CategoriaRepository categoriaRepository, ProductoRepository productoRepository) {
        this.categoriaRepository = categoriaRepository;
        this.productoRepository = productoRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoriaDto> listarTodas() {
        return categoriaRepository.findAllByOrderByNombreAsc()
                .stream()
                .map(this::mapearADto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CategoriaDto> listarActivas() {
        return categoriaRepository.findByActivoTrueOrderByNombreAsc()
                .stream()
                .map(this::mapearADto)
                .toList();
    }

    @Transactional
    public CategoriaDto registrarCategoria(CategoriaRegistroDto dto) {
        String nombreLimpio = dto.nombre() != null ? dto.nombre().trim() : "";
        if (nombreLimpio.isEmpty()) {
            throw new IllegalArgumentException("El nombre de la categoría es obligatorio.");
        }
        if (categoriaRepository.existsByNombreIgnoreCase(nombreLimpio)) {
            throw new IllegalStateException("Ya existe una categoría con el nombre: " + nombreLimpio);
        }

        Categoria categoria = new Categoria();
        categoria.setNombre(nombreLimpio);
        categoria.setDescripcion(dto.descripcion() != null ? dto.descripcion().trim() : null);
        categoria.setActivo(dto.activo() != null ? dto.activo() : true);

        return mapearADto(categoriaRepository.save(categoria));
    }

    @Transactional
    public CategoriaDto actualizarCategoria(Long id, CategoriaRegistroDto dto) {
        Categoria categoria = categoriaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Categoría no encontrada con ID: " + id));

        String nombreLimpio = dto.nombre() != null ? dto.nombre().trim() : "";
        if (nombreLimpio.isEmpty()) {
            throw new IllegalArgumentException("El nombre de la categoría es obligatorio.");
        }

        if (!categoria.getNombre().equalsIgnoreCase(nombreLimpio)
                && categoriaRepository.existsByNombreIgnoreCase(nombreLimpio)) {
            throw new IllegalStateException("Ya existe otra categoría con el nombre: " + nombreLimpio);
        }

        categoria.setNombre(nombreLimpio);
        categoria.setDescripcion(dto.descripcion() != null ? dto.descripcion().trim() : null);
        if (dto.activo() != null) {
            categoria.setActivo(dto.activo());
        }

        return mapearADto(categoriaRepository.save(categoria));
    }

    @Transactional
    public void cambiarEstadoActivo(Long id, boolean activo) {
        Categoria categoria = categoriaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Categoría no encontrada con ID: " + id));
        categoria.setActivo(activo);
        categoriaRepository.save(categoria);
    }

    @Transactional
    public void eliminarCategoria(Long id) {
        Categoria categoria = categoriaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Categoría no encontrada con ID: " + id));

        if (productoRepository.existsByCategoriaIgnoreCase(categoria.getNombre())) {
            throw new IllegalStateException(
                    "No se puede eliminar la categoría \"" + categoria.getNombre() + "\" porque tiene productos relacionados."
            );
        }

        categoriaRepository.delete(categoria);
    }

    private CategoriaDto mapearADto(Categoria c) {
        long cantidadProductos = productoRepository.countByCategoriaIgnoreCase(c.getNombre());
        return new CategoriaDto(
                c.getId(),
                c.getNombre(),
                c.getDescripcion(),
                c.getActivo(),
                cantidadProductos,
                c.getFechaCreacion(),
                c.getFechaActualizacion()
        );
    }
}
