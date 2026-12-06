package com.isai.backend.app.mensajeria.repositorio;

import com.isai.backend.app.mensajeria.modelo.Contacto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ContactoRepository extends JpaRepository<Contacto, Long> {
    Optional<Contacto> findByJid(String jid);
}
