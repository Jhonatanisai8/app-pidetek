package com.isai.backend.app.campana.repositorio;

import com.isai.backend.app.campana.modelo.ListaContactos;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ListaContactosRepository extends JpaRepository<ListaContactos, Long> {

    List<ListaContactos> findAllByOrderByFechaCreacionDesc();
}
