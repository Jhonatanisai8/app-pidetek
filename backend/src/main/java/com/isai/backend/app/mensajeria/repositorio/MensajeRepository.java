package com.isai.backend.app.mensajeria.repositorio;

import com.isai.backend.app.mensajeria.modelo.Mensaje;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MensajeRepository extends JpaRepository<Mensaje, Long> {

    Optional<Mensaje> findByIdMensajeWhatsApp(String idMensajeWhatsApp);

    @Query("SELECT m FROM Mensaje m LEFT JOIN FETCH m.archivosAdjuntos WHERE m.conversacion.id = :conversacionId ORDER BY m.fechaHora ASC")
    List<Mensaje> listarPorConversacionId(Long conversacionId);

    @Query("SELECT m FROM Mensaje m LEFT JOIN FETCH m.archivosAdjuntos WHERE m.conversacion.id = :conversacionId ORDER BY m.fechaHora DESC")
    List<Mensaje> listarUltimosPorConversacionId(Long conversacionId);
}
