package com.example.acceso.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "ingredientes")
public class Ingrediente extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nombre;

    @Column(columnDefinition = "TEXT")
    private String descripcion;

    @Column(nullable = false, precision = 10, scale = 3)
    private BigDecimal cantidadActual;

    @Column(nullable = false, precision = 10, scale = 3)
    private BigDecimal stockMinimo;

    @Column(nullable = false, length = 20)
    private String unidad; // kg, litros, gramos, ml, etc.

    @Column(nullable = false)
    private int estado = 1; // 1: Activo, 0: Inactivo, 2: Eliminado

    @Column(name = "costo_unitario", precision = 10, scale = 2)
    private BigDecimal costoUnitario;

    @Column(name = "proveedor", length = 100)
    private String proveedor;

    // Constructores
    public Ingrediente() {
    }

    public Ingrediente(String nombre, String descripcion, BigDecimal cantidadActual, 
                      BigDecimal stockMinimo, String unidad) {
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.cantidadActual = cantidadActual;
        this.stockMinimo = stockMinimo;
        this.unidad = unidad;
        this.estado = 1;
    }

    // Getters y Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public void setDescripcion(String descripcion) {
        this.descripcion = descripcion;
    }

    public BigDecimal getCantidadActual() {
        return cantidadActual;
    }

    public void setCantidadActual(BigDecimal cantidadActual) {
        this.cantidadActual = cantidadActual;
    }

    public BigDecimal getStockMinimo() {
        return stockMinimo;
    }

    public void setStockMinimo(BigDecimal stockMinimo) {
        this.stockMinimo = stockMinimo;
    }

    public String getUnidad() {
        return unidad;
    }

    public void setUnidad(String unidad) {
        this.unidad = unidad;
    }

    public int getEstado() {
        return estado;
    }

    public void setEstado(int estado) {
        this.estado = estado;
    }

    public BigDecimal getCostoUnitario() {
        return costoUnitario;
    }

    public void setCostoUnitario(BigDecimal costoUnitario) {
        this.costoUnitario = costoUnitario;
    }

    public String getProveedor() {
        return proveedor;
    }

    public void setProveedor(String proveedor) {
        this.proveedor = proveedor;
    }

    // Método para verificar si está bajo stock mínimo
    public boolean isBajoStockMinimo() {
        return cantidadActual.compareTo(stockMinimo) <= 0;
    }

    // Método para obtener el porcentaje de stock
    public BigDecimal getPorcentajeStock() {
        if (stockMinimo.compareTo(BigDecimal.ZERO) == 0) {
            return BigDecimal.valueOf(100);
        }
        return cantidadActual.divide(stockMinimo, 2, java.math.RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100));
    }

    @Override
    public String toString() {
        return "Ingrediente{" +
                "id=" + id +
                ", nombre='" + nombre + '\'' +
                ", cantidadActual=" + cantidadActual +
                ", stockMinimo=" + stockMinimo +
                ", unidad='" + unidad + '\'' +
                ", estado=" + estado +
                '}';
    }
}
