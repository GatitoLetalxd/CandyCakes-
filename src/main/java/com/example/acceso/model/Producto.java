package com.example.acceso.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "productos")
public class Producto extends Auditable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nombre;

    @Column(columnDefinition = "TEXT")
    private String descripcion;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal precio;

    @Column(nullable = false)
    private int stock = 0;

    @Column(nullable = false)
    private int estado = 1; // 1: Activo, 0: Inactivo, 2: Eliminado

    @Column(name = "stockminimo", nullable = false)
    private int stockminimo = 0;

    @Column(name = "tipo_producto", length = 20)
    private String tipoProducto = "unidad";

    @Column(name = "cantidad_base")
    private Integer cantidadBase = 10;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_categorias", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Categoria categoria;

    @Column(length = 255)
    private String foto;

    // Constructores
    public Producto() {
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

    public BigDecimal getPrecio() {
        return precio;
    }

    public void setPrecio(BigDecimal precio) {
        this.precio = precio;
    }

    public int getStock() {
        return stock;
    }

    public void setStock(int stock) {
        this.stock = stock;
    }

    public int getEstado() {
        return estado;
    }

    public void setEstado(int estado) {
        this.estado = estado;
    }

    public Categoria getCategoria() {
        return categoria;
    }

    public void setCategoria(Categoria categoria) {
        this.categoria = categoria;
    }

    public int getStockMinimo() {
        return stockminimo;
    }

    public void setStockMinimo(int stockminimo) {
        this.stockminimo = stockminimo;
    }

    public String getFoto() {
        return foto;
    }

    public void setFoto(String foto) {
        this.foto = foto;
    }

    public String getTipoProducto() {
        return tipoProducto;
    }

    public void setTipoProducto(String tipoProducto) {
        this.tipoProducto = tipoProducto;
    }

    public Integer getCantidadBase() {
        return cantidadBase;
    }

    public void setCantidadBase(Integer cantidadBase) {
        this.cantidadBase = cantidadBase;
    }

    @Override
    public String toString() {
        return "Producto{" +
                "id=" + id +
                ", nombre='" + nombre + '\'' +
                ", precio=" + precio +
                ", foto='" + foto + '\'' +
                ", stockminimo=" + stockminimo +
                ", stock=" + stock +
                ", estado=" + estado +
                '}';
    }
}