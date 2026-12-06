package com.isai.backend.app.mensajeria.modelo;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "mensajes", indexes = {
    @Index(name = "idx_mensajes_conversacion_fecha", columnList = "conversacion_id, fecha_hora")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Mensaje {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "conversacion_id", nullable = false)
    private Conversacion conversacion;

    @Column(name = "id_mensaje_whatsapp", nullable = false, unique = true, length = 100)
    private String idMensajeWhatsApp; // ej: 3EB0...

    @Column(name = "es_saliente", nullable = false)
    private Boolean esSaliente;

    @Column(name = "tipo", nullable = false, length = 30)
    private String tipo; // text, image, video, audio, document, sticker

    @Column(name = "contenido", columnDefinition = "TEXT")
    private String contenido;

    @Column(name = "estado", length = 30)
    private String estado; // PENDING, SERVER_ACK, DELIVERY_ACK, READ, PLAYED

    @Column(name = "fecha_hora", nullable = false)
    private LocalDateTime fechaHora;

    @Column(name = "fecha_creacion", updatable = false)
    private LocalDateTime fechaCreacion;

    @OneToMany(mappedBy = "mensaje", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ArchivoAdjunto> archivosAdjuntos = new ArrayList<>();

    @PrePersist
    public void alCrear() {
        this.fechaCreacion = LocalDateTime.now();
    }
}
