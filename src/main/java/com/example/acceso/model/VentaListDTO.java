package com.example.acceso.model;


import java.math.BigDecimal;
import java.time.LocalDateTime;

public class VentaListDTO {
    private Long id;
    private String numeroVenta;
    private String clienteNombre;
    private String clienteTelefono;
    private String clienteEmail;
    private LocalDateTime fechaVenta;
    private BigDecimal total;
    private String estado;
    private String metodoPago;

    // Constructor
    public VentaListDTO(Long id, String numeroVenta, String clienteNombre, 
                       String clienteTelefono, String clienteEmail, 
                       LocalDateTime fechaVenta, BigDecimal total, 
                       String estado, String metodoPago) {
        this.id = id;
        this.numeroVenta = numeroVenta;
        this.clienteNombre = clienteNombre;
        this.clienteTelefono = clienteTelefono;
        this.clienteEmail = clienteEmail;
        this.fechaVenta = fechaVenta;
        this.total = total;
        this.estado = estado;
        this.metodoPago = metodoPago;
    }

    // Getters y Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNumeroVenta() { return numeroVenta; }
    public void setNumeroVenta(String numeroVenta) { this.numeroVenta = numeroVenta; }

    public String getClienteNombre() { return clienteNombre; }
    public void setClienteNombre(String clienteNombre) { this.clienteNombre = clienteNombre; }

    public String getClienteTelefono() { return clienteTelefono; }
    public void setClienteTelefono(String clienteTelefono) { this.clienteTelefono = clienteTelefono; }

    public String getClienteEmail() { return clienteEmail; }
    public void setClienteEmail(String clienteEmail) { this.clienteEmail = clienteEmail; }

    public LocalDateTime getFechaVenta() { return fechaVenta; }
    public void setFechaVenta(LocalDateTime fechaVenta) { this.fechaVenta = fechaVenta; }

    public BigDecimal getTotal() { return total; }
    public void setTotal(BigDecimal total) { this.total = total; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public String getMetodoPago() { return metodoPago; }
    public void setMetodoPago(String metodoPago) { this.metodoPago = metodoPago; }
}
