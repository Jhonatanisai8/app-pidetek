package com.isai.backend.app.producto.servicio;

import com.isai.backend.app.producto.dto.ProductoDto;
import com.isai.backend.app.producto.dto.ProductoRegistroDto;
import com.isai.backend.app.producto.modelo.Producto;
import com.isai.backend.app.producto.repositorio.ProductoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductoService {

    private final ProductoRepository productoRepository;

    public ProductoService(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductoDto> listarTodos() {
        return productoRepository.findAllByOrderByFechaCreacionDesc()
                .stream()
                .map(this::mapearADto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProductoDto> listarActivos() {
        return productoRepository.findByActivoTrueOrderByNombreAsc()
                .stream()
                .map(this::mapearADto)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductoDto obtenerPorId(Long id) {
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado con ID: " + id));
        return mapearADto(producto);
    }

    @Transactional
    public ProductoDto registrarProducto(ProductoRegistroDto dto) {
        Producto producto = new Producto();
        producto.setNombre(dto.nombre());
        producto.setDescripcion(dto.descripcion());
        producto.setCodigo(dto.codigo());
        producto.setPrecio(dto.precio());
        producto.setStock(dto.stock());
        producto.setCategoria(dto.categoria());
        producto.setTallas(dto.tallas());
        producto.setColores(dto.colores());
        producto.setMaterial(dto.material());
        producto.setImagenUrl(dto.imagenUrl());
        producto.setActivo(dto.activo() != null ? dto.activo() : true);

        Producto guardado = productoRepository.save(producto);
        return mapearADto(guardado);
    }

    @Transactional
    public ProductoDto actualizarProducto(Long id, ProductoRegistroDto dto) {
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado con ID: " + id));

        producto.setNombre(dto.nombre());
        producto.setDescripcion(dto.descripcion());
        producto.setCodigo(dto.codigo());
        producto.setPrecio(dto.precio());
        producto.setStock(dto.stock());
        producto.setCategoria(dto.categoria());
        producto.setTallas(dto.tallas());
        producto.setColores(dto.colores());
        producto.setMaterial(dto.material());
        if (dto.imagenUrl() != null && !dto.imagenUrl().isBlank()) {
            producto.setImagenUrl(dto.imagenUrl());
        }
        if (dto.activo() != null) {
            producto.setActivo(dto.activo());
        }

        Producto actualizado = productoRepository.save(producto);
        return mapearADto(actualizado);
    }

    @Transactional
    public void cambiarEstadoActivo(Long id, boolean activo) {
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado con ID: " + id));
        producto.setActivo(activo);
        productoRepository.save(producto);
    }

    @Transactional
    public void eliminarProducto(Long id) {
        productoRepository.deleteById(id);
    }

    private ProductoDto mapearADto(Producto p) {
        return new ProductoDto(
                p.getId(),
                p.getNombre(),
                p.getDescripcion(),
                p.getCodigo(),
                p.getPrecio(),
                p.getStock(),
                p.getCategoria(),
                p.getTallas(),
                p.getColores(),
                p.getMaterial(),
                p.getImagenUrl(),
                p.getActivo(),
                p.getFechaCreacion(),
                p.getFechaActualizacion()
        );
    }
}
