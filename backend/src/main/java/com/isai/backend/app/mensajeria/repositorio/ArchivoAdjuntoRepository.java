package com.isai.backend.app.mensajeria.repositorio;

import com.isai.backend.app.mensajeria.dto.DatosDescargaAdjuntoDto;
import com.isai.backend.app.mensajeria.modelo.ArchivoAdjunto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface ArchivoAdjuntoRepository extends JpaRepository<ArchivoAdjunto, Long> {
    List<ArchivoAdjunto> findByMensajeId(Long mensajeId);

    @Query("""
            SELECT new com.isai.backend.app.mensajeria.dto.DatosDescargaAdjuntoDto(
                a.id, a.rutaLocal, a.tipoMime, a.nombreArchivo, m.idMensajeWhatsApp, s.identificadorSesion)
            FROM ArchivoAdjunto a
            JOIN a.mensaje m
            JOIN m.conversacion c
            JOIN c.sesion s
            WHERE m.idMensajeWhatsApp = :idMensajeWhatsApp
            ORDER BY a.id ASC
            """)
    List<DatosDescargaAdjuntoDto> buscarDatosDescargaPorIdMensajeWhatsApp(String idMensajeWhatsApp);

    @Modifying
    @Transactional
    @Query("UPDATE ArchivoAdjunto a SET a.rutaLocal = :rutaLocal, a.tamanoBytes = :tamanoBytes, "
            + "a.tipoMime = COALESCE(a.tipoMime, :tipoMime) WHERE a.id = :id")
    int actualizarRutaLocal(Long id, String rutaLocal, Long tamanoBytes, String tipoMime);
}
