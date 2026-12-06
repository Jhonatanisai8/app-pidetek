package com.isai.backend.app.mensajeria.modelo;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "archivos_adjuntos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ArchivoAdjunto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "mensaje_id", nullable = false)
    @JsonIgnore
    private Mensaje mensaje;

    @Column(name = "tipo_mime", length = 100)
    private String tipoMime;

    @Column(name = "nombre_archivo", length = 255)
    private String nombreArchivo;

    @Column(name = "ruta_almacenamiento", columnDefinition = "TEXT")
    private String rutaAlmacenamiento;

    /**
     * Nombre del archivo multimedia en alta resolución guardado en disco (dentro de uploads/mensajes).
     * Es null mientras el archivo no se haya descargado del Gateway.
     */
    @Column(name = "ruta_local", length = 255)
    private String rutaLocal;

    @Column(name = "url_miniatura", columnDefinition = "TEXT")
    private String urlMiniatura;

    @Column(name = "tamano_bytes")
    private Long tamanoBytes;

    @Column(name = "duracion_segundos")
    private Integer duracionSegundos;

    @Column(name = "fecha_creacion", updatable = false)
    private LocalDateTime fechaCreacion;

    @PrePersist
    public void alCrear() {
        this.fechaCreacion = LocalDateTime.now();
    }
}
