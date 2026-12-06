package com.isai.backend.app.mensajeria.modelo;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sesiones_whatsapp")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SesionWhatsApp {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "identificador_sesion", nullable = false, unique = true, length = 100)
    private String identificadorSesion; // ej: "sesion-demo"

    @Column(name = "numero_telefono", length = 30)
    private String numeroTelefono;

    @Column(name = "nombre", length = 100)
    private String nombre;

    @Column(name = "estado", length = 30)
    private String estado; // CONNECTED, DISCONNECTED, etc.

    @Column(name = "fecha_creacion", updatable = false)
    private LocalDateTime fechaCreacion;

    @Column(name = "fecha_actualizacion")
    private LocalDateTime fechaActualizacion;

    @PrePersist
    public void alCrear() {
        this.fechaCreacion = LocalDateTime.now();
        this.fechaActualizacion = LocalDateTime.now();
    }

    @PreUpdate
    public void alActualizar() {
        this.fechaActualizacion = LocalDateTime.now();
    }
}
