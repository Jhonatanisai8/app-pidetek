package com.isai.backend.app.kanban.modelo;

import jakarta.persistence.*;

@Entity
@Table(name = "etapas_kanban")
public class EtapaKanban {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String nombre;

    @Column(nullable = false, length = 20)
    private String color = "#2A2B2E";

    @Column(nullable = false)
    private Integer orden = 0;

    public EtapaKanban() {
    }

    public EtapaKanban(String nombre, String color, Integer orden) {
        this.nombre = nombre;
        this.color = color;
        this.orden = orden;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }

    public Integer getOrden() { return orden; }
    public void setOrden(Integer orden) { this.orden = orden; }
}
