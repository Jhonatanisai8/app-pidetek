package com.isai.backend.app.mensajeria.modelo;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "contactos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Contacto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "jid", nullable = false, unique = true, length = 150)
    private String jid; // ej: "51953816716@s.whatsapp.net" o "162074953011211@lid"

    @Column(name = "numero_telefono", length = 30)
    private String numeroTelefono;

    @Column(name = "nombre", length = 150)
    private String nombre;

    @Column(name = "url_foto_perfil", columnDefinition = "TEXT")
    private String urlFotoPerfil;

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
