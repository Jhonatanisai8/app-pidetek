package com.isai.backend.app.mensajeria.repositorio;

import com.isai.backend.app.mensajeria.modelo.Contacto;
import com.isai.backend.app.mensajeria.modelo.Conversacion;
import com.isai.backend.app.mensajeria.modelo.SesionWhatsApp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConversacionRepository extends JpaRepository<Conversacion, Long> {

    Optional<Conversacion> findBySesionAndContacto(SesionWhatsApp sesion, Contacto contacto);

    @Query("SELECT c FROM Conversacion c JOIN FETCH c.contacto JOIN FETCH c.sesion ORDER BY c.fechaUltimoMensaje DESC")
    List<Conversacion> listarTodasOrdenadasPorFecha();

    @Query("SELECT c FROM Conversacion c JOIN FETCH c.contacto JOIN FETCH c.sesion WHERE c.sesion.identificadorSesion = :identificadorSesion ORDER BY c.fechaUltimoMensaje DESC")
    List<Conversacion> listarPorIdentificadorSesion(String identificadorSesion);
}
