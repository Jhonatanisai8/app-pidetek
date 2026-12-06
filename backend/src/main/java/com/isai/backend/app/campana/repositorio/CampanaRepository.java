package com.isai.backend.app.campana.repositorio;

import com.isai.backend.app.campana.modelo.Campana;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CampanaRepository extends JpaRepository<Campana, Long> {

    List<Campana> findAllByOrderByFechaCreacionDesc();
}
