package com.isai.backend.app.mensajeria.modelo;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "conversaciones", uniqueConstraints = {
    @UniqueConstraint(name = "uq_conversacion_sesion_contacto", columnNames = {"sesion_id", "contacto_id"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Conversacion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sesion_id", nullable = false)
    private SesionWhatsApp sesion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contacto_id", nullable = false)
    private Contacto contacto;

    @Column(name = "ultimo_mensaje", columnDefinition = "TEXT")
    private String ultimoMensaje;

    @Column(name = "ultimo_mensaje_es_saliente")
    private Boolean ultimoMensajeEsSaliente;

    @Column(name = "ultimo_mensaje_estado", length = 30)
    private String ultimoMensajeEstado; // PENDING, SERVER_ACK, DELIVERY_ACK, READ

    @Column(name = "mensajes_no_leidos")
    private Integer mensajesNoLeidos;

    @Column(name = "fecha_ultimo_mensaje")
    private LocalDateTime fechaUltimoMensaje;

    @Column(name = "estado", length = 30)
    private String estado; // ACTIVA, ARCHIVADA, CERRADA

    @Column(name = "etapa_kanban_id")
    private Long etapaKanbanId;

    @Column(name = "fecha_creacion", updatable = false)
    private LocalDateTime fechaCreacion;

    @Column(name = "fecha_actualizacion")
    private LocalDateTime fechaActualizacion;

    @PrePersist
    public void alCrear() {
        this.fechaCreacion = LocalDateTime.now();
        this.fechaActualizacion = LocalDateTime.now();
        if (this.mensajesNoLeidos == null) {
            this.mensajesNoLeidos = 0;
        }
        if (this.estado == null) {
            this.estado = "ACTIVA";
        }
    }

    @PreUpdate
    public void alActualizar() {
        this.fechaActualizacion = LocalDateTime.now();
    }
}
