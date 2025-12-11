package com.example.acceso.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * DTO para serializar ventas completas a JSON
 */
public class VentaJsonDTO {
    private Long id;
    private String numeroVenta;
    private String clienteNombre;
    private String clienteTelefono;
    private String clienteEmail;
    private String direccionEntrega;
    private LocalDateTime fechaVenta;
    private LocalDateTime fechaEntrega;
    private BigDecimal subtotal;
    private BigDecimal costoEnvio;
    private BigDecimal total;
    private String estado;
    private String metodoPago;
    private String observaciones;
    private String comprobantePago;
    private List<VentaDetalleJsonDTO> detalles;

    // Constructor vacío
    public VentaJsonDTO() {
        this.detalles = new ArrayList<>();
    }

    // Constructor desde entidad Venta
    public VentaJsonDTO(Venta venta) {
        this.id = venta.getId();
        this.numeroVenta = venta.getNumeroVenta();
        this.clienteNombre = venta.getClienteNombre();
        this.clienteTelefono = venta.getClienteTelefono();
        this.clienteEmail = venta.getClienteEmail();
        this.direccionEntrega = venta.getDireccionEntrega();
        this.fechaVenta = venta.getFechaVenta();
        this.fechaEntrega = venta.getFechaEntrega();
        this.subtotal = venta.getSubtotal();
        this.costoEnvio = venta.getCostoEnvio();
        this.total = venta.getTotal();
        this.estado = venta.getEstado();
        this.metodoPago = venta.getMetodoPago();
        this.observaciones = venta.getObservaciones();
        this.comprobantePago = venta.getComprobantePago();
        
        // Convertir detalles
        if (venta.getDetalles() != null) {
            this.detalles = venta.getDetalles().stream()
                    .map(VentaDetalleJsonDTO::new)
                    .collect(Collectors.toList());
        } else {
            this.detalles = new ArrayList<>();
        }
    }

    // Getters y Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNumeroVenta() {
        return numeroVenta;
    }

    public void setNumeroVenta(String numeroVenta) {
        this.numeroVenta = numeroVenta;
    }

    public String getClienteNombre() {
        return clienteNombre;
    }

    public void setClienteNombre(String clienteNombre) {
        this.clienteNombre = clienteNombre;
    }

    public String getClienteTelefono() {
        return clienteTelefono;
    }

    public void setClienteTelefono(String clienteTelefono) {
        this.clienteTelefono = clienteTelefono;
    }

    public String getClienteEmail() {
        return clienteEmail;
    }

    public void setClienteEmail(String clienteEmail) {
        this.clienteEmail = clienteEmail;
    }

    public String getDireccionEntrega() {
        return direccionEntrega;
    }

    public void setDireccionEntrega(String direccionEntrega) {
        this.direccionEntrega = direccionEntrega;
    }

    public LocalDateTime getFechaVenta() {
        return fechaVenta;
    }

    public void setFechaVenta(LocalDateTime fechaVenta) {
        this.fechaVenta = fechaVenta;
    }

    public LocalDateTime getFechaEntrega() {
        return fechaEntrega;
    }

    public void setFechaEntrega(LocalDateTime fechaEntrega) {
        this.fechaEntrega = fechaEntrega;
    }

    public BigDecimal getSubtotal() {
        return subtotal;
    }

    public void setSubtotal(BigDecimal subtotal) {
        this.subtotal = subtotal;
    }

    public BigDecimal getCostoEnvio() {
        return costoEnvio;
    }

    public void setCostoEnvio(BigDecimal costoEnvio) {
        this.costoEnvio = costoEnvio;
    }

    public BigDecimal getTotal() {
        return total;
    }

    public void setTotal(BigDecimal total) {
        this.total = total;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public String getMetodoPago() {
        return metodoPago;
    }

    public void setMetodoPago(String metodoPago) {
        this.metodoPago = metodoPago;
    }

    public String getObservaciones() {
        return observaciones;
    }

    public void setObservaciones(String observaciones) {
        this.observaciones = observaciones;
    }

    public String getComprobantePago() {
        return comprobantePago;
    }

    public void setComprobantePago(String comprobantePago) {
        this.comprobantePago = comprobantePago;
    }

    public List<VentaDetalleJsonDTO> getDetalles() {
        return detalles;
    }

    public void setDetalles(List<VentaDetalleJsonDTO> detalles) {
        this.detalles = detalles;
    }
}

