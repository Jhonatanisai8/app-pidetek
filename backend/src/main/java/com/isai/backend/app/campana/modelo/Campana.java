package com.isai.backend.app.campana.modelo;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "campanas")
public class Campana {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String titulo;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String mensaje;

    @Column(length = 500)
    private String imagenUrl;

    @Column(name = "intervalo_segundos", nullable = false)
    private Integer intervaloSegundos = 30;

    @Column(name = "total_contactos", nullable = false)
    private Integer totalContactos = 0;

    @Column(nullable = false)
    private Integer enviados = 0;

    @Column(nullable = false)
    private Integer fallidos = 0;

    @Column(nullable = false, length = 30)
    private String estado = "EN_PROGRESO";

    @Column(name = "fecha_creacion", nullable = false)
    private LocalDateTime fechaCreacion;

    @Column(name = "fecha_fin")
    private LocalDateTime fechaFin;

    public Campana() {
    }

    @PrePersist
    public void alCrear() {
        this.fechaCreacion = LocalDateTime.now();
        if (this.intervaloSegundos == null || this.intervaloSegundos < 5) {
            this.intervaloSegundos = 30;
        }
        if (this.estado == null) {
            this.estado = "EN_PROGRESO";
        }
        if (this.enviados == null) {
            this.enviados = 0;
        }
        if (this.fallidos == null) {
            this.fallidos = 0;
        }
        if (this.totalContactos == null) {
            this.totalContactos = 0;
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }

    public String getMensaje() { return mensaje; }
    public void setMensaje(String mensaje) { this.mensaje = mensaje; }

    public String getImagenUrl() { return imagenUrl; }
    public void setImagenUrl(String imagenUrl) { this.imagenUrl = imagenUrl; }

    public Integer getIntervaloSegundos() { return intervaloSegundos; }
    public void setIntervaloSegundos(Integer intervaloSegundos) { this.intervaloSegundos = intervaloSegundos; }

    public Integer getTotalContactos() { return totalContactos; }
    public void setTotalContactos(Integer totalContactos) { this.totalContactos = totalContactos; }

    public Integer getEnviados() { return enviados; }
    public void setEnviados(Integer enviados) { this.enviados = enviados; }

    public Integer getFallidos() { return fallidos; }
    public void setFallidos(Integer fallidos) { this.fallidos = fallidos; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public LocalDateTime getFechaCreacion() { return fechaCreacion; }
    public void setFechaCreacion(LocalDateTime fechaCreacion) { this.fechaCreacion = fechaCreacion; }

    public LocalDateTime getFechaFin() { return fechaFin; }
    public void setFechaFin(LocalDateTime fechaFin) { this.fechaFin = fechaFin; }
}
