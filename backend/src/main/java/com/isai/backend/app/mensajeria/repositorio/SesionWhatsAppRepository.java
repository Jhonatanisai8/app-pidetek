package com.isai.backend.app.mensajeria.repositorio;

import com.isai.backend.app.mensajeria.modelo.SesionWhatsApp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SesionWhatsAppRepository extends JpaRepository<SesionWhatsApp, Long> {
    Optional<SesionWhatsApp> findByIdentificadorSesion(String identificadorSesion);
}
