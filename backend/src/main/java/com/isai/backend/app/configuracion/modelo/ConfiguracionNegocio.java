package com.isai.backend.app.configuracion.modelo;

import jakarta.persistence.*;

@Entity
@Table(name = "configuracion_negocio")
public class ConfiguracionNegocio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "nombre_negocio", nullable = false, length = 150)
    private String nombreNegocio = "Mi Negocio";

    @Column(nullable = false, length = 100)
    private String rubro = "Pollería / Restaurante";

    @Column(length = 250)
    private String direccion = "";

    @Column(name = "horario_atencion", length = 150)
    private String horarioAtencion = "Lunes a Domingo de 12:00 pm a 11:00 pm";

    @Column(name = "medios_pago", length = 250)
    private String mediosPago = "Yape, Plin, transferencia bancaria y efectivo";

    @Column(name = "costo_delivery", length = 150)
    private String costoDelivery = "Delivery disponible (consultar tarifa según zona)";

    @Column(name = "instrucciones_bot", columnDefinition = "TEXT")
    private String instruccionesBot = "Pregunta amablemente por la presa (pecho o pierna), cremas incluidas, dirección de delivery o si recoge en local.";

    @Column(name = "palabras_gancho", columnDefinition = "TEXT")
    private String palabrasGancho = "informacion, información, info, precio, cuanto, cuánto, cuesta, vale, stock, disponible, catalogo, catálogo, pollo, brasa, combo, carta, menu, menú, delivery, quiero, busco, tienes, vendes, reservar, pedir";

    public ConfiguracionNegocio() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNombreNegocio() { return nombreNegocio; }
    public void setNombreNegocio(String nombreNegocio) { this.nombreNegocio = nombreNegocio; }

    public String getRubro() { return rubro; }
    public void setRubro(String rubro) { this.rubro = rubro; }

    public String getDireccion() { return direccion; }
    public void setDireccion(String direccion) { this.direccion = direccion; }

    public String getHorarioAtencion() { return horarioAtencion; }
    public void setHorarioAtencion(String horarioAtencion) { this.horarioAtencion = horarioAtencion; }

    public String getMediosPago() { return mediosPago; }
    public void setMediosPago(String mediosPago) { this.mediosPago = mediosPago; }

    public String getCostoDelivery() { return costoDelivery; }
    public void setCostoDelivery(String costoDelivery) { this.costoDelivery = costoDelivery; }

    public String getInstruccionesBot() { return instruccionesBot; }
    public void setInstruccionesBot(String instruccionesBot) { this.instruccionesBot = instruccionesBot; }

    public String getPalabrasGancho() { return palabrasGancho; }
    public void setPalabrasGancho(String palabrasGancho) { this.palabrasGancho = palabrasGancho; }
}
