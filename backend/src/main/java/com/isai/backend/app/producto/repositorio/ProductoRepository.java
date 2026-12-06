package com.isai.backend.app.producto.repositorio;

import com.isai.backend.app.producto.modelo.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductoRepository extends JpaRepository<Producto, Long> {

    List<Producto> findAllByOrderByFechaCreacionDesc();

    List<Producto> findByActivoTrueOrderByNombreAsc();

    List<Producto> findByCategoriaIgnoreCaseAndActivoTrue(String categoria);

    boolean existsByCategoriaIgnoreCase(String categoria);

    long countByCategoriaIgnoreCase(String categoria);
}
