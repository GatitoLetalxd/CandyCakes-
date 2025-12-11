/**
 * API de Ventas - Cliente JavaScript
 * Este archivo contiene funciones para interactuar con las APIs de ventas
 */

class VentasAPI {
    constructor() {
        this.baseURL = '/api/ventas';
    }

    /**
     * Lista todas las ventas con filtros opcionales
     */
    async listarVentas(filtros = {}) {
        const params = new URLSearchParams();
        
        if (filtros.page !== undefined) params.append('page', filtros.page);
        if (filtros.size !== undefined) params.append('size', filtros.size);
        if (filtros.sort) params.append('sort', filtros.sort);
        if (filtros.direction) params.append('direction', filtros.direction);
        if (filtros.estado) params.append('estado', filtros.estado);
        if (filtros.cliente) params.append('cliente', filtros.cliente);
        if (filtros.fechaInicio) params.append('fechaInicio', filtros.fechaInicio);
        if (filtros.fechaFin) params.append('fechaFin', filtros.fechaFin);

        try {
            const response = await fetch(`${this.baseURL}?${params.toString()}`);
            return await response.json();
        } catch (error) {
            console.error('Error al listar ventas:', error);
            throw error;
        }
    }

    /**
     * Obtiene una venta por ID
     */
    async obtenerVenta(id) {
        try {
            const response = await fetch(`${this.baseURL}/${id}`);
            return await response.json();
        } catch (error) {
            console.error('Error al obtener venta:', error);
            throw error;
        }
    }

    /**
     * Crea una nueva venta
     */
    async crearVenta(ventaData) {
        try {
            const response = await fetch(this.baseURL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(ventaData)
            });
            return await response.json();
        } catch (error) {
            console.error('Error al crear venta:', error);
            throw error;
        }
    }

    /**
     * Actualiza el estado de una venta
     */
    async actualizarEstadoVenta(id, estado) {
        try {
            const response = await fetch(`${this.baseURL}/${id}/estado?estado=${estado}`, {
                method: 'PUT'
            });
            return await response.json();
        } catch (error) {
            console.error('Error al actualizar estado:', error);
            throw error;
        }
    }

    /**
     * Obtiene estadísticas de ventas
     */
    async obtenerEstadisticas(fechaInicio, fechaFin) {
        const params = new URLSearchParams();
        if (fechaInicio) params.append('fechaInicio', fechaInicio);
        if (fechaFin) params.append('fechaFin', fechaFin);

        try {
            const response = await fetch(`${this.baseURL}/estadisticas?${params.toString()}`);
            return await response.json();
        } catch (error) {
            console.error('Error al obtener estadísticas:', error);
            throw error;
        }
    }

    /**
     * Busca ventas por cliente
     */
    async buscarVentasPorCliente(cliente, page = 0, size = 10) {
        try {
            const response = await fetch(`${this.baseURL}/buscar/cliente?cliente=${encodeURIComponent(cliente)}&page=${page}&size=${size}`);
            return await response.json();
        } catch (error) {
            console.error('Error al buscar ventas por cliente:', error);
            throw error;
        }
    }

    /**
     * Obtiene ventas por estado
     */
    async obtenerVentasPorEstado(estado, page = 0, size = 10) {
        try {
            const response = await fetch(`${this.baseURL}/estado/${estado}?page=${page}&size=${size}`);
            return await response.json();
        } catch (error) {
            console.error('Error al obtener ventas por estado:', error);
            throw error;
        }
    }

    /**
     * Obtiene resumen de ventas del día
     */
    async obtenerResumenDelDia() {
        try {
            const response = await fetch(`${this.baseURL}/resumen/dia`);
            return await response.json();
        } catch (error) {
            console.error('Error al obtener resumen del día:', error);
            throw error;
        }
    }

    /**
     * Obtiene productos más vendidos
     */
    async obtenerProductosMasVendidos(fechaInicio, fechaFin, limit = 10) {
        const params = new URLSearchParams();
        if (fechaInicio) params.append('fechaInicio', fechaInicio);
        if (fechaFin) params.append('fechaFin', fechaFin);
        params.append('limit', limit);

        try {
            const response = await fetch(`${this.baseURL}/productos-mas-vendidos?${params.toString()}`);
            return await response.json();
        } catch (error) {
            console.error('Error al obtener productos más vendidos:', error);
            throw error;
        }
    }
}

// Crear instancia global
const ventasAPI = new VentasAPI();

// Ejemplos de uso
document.addEventListener('DOMContentLoaded', function() {
    // Ejemplo: Cargar ventas pendientes al cargar la página
    cargarVentasPendientes();
    
    // Ejemplo: Mostrar resumen del día
    mostrarResumenDelDia();
});

/**
 * Carga ventas pendientes
 */
async function cargarVentasPendientes() {
    try {
        const ventas = await ventasAPI.obtenerVentasPorEstado('PENDIENTE', 0, 10);
        console.log('Ventas pendientes:', ventas);
        
        // Aquí puedes actualizar la UI con las ventas pendientes
        actualizarTablaVentas(ventas.content);
    } catch (error) {
        console.error('Error al cargar ventas pendientes:', error);
    }
}

/**
 * Muestra el resumen del día
 */
async function mostrarResumenDelDia() {
    try {
        const resumen = await ventasAPI.obtenerResumenDelDia();
        console.log('Resumen del día:', resumen);
        
        // Aquí puedes actualizar la UI con el resumen
        actualizarResumenDelDia(resumen.data);
    } catch (error) {
        console.error('Error al obtener resumen del día:', error);
    }
}

/**
 * Actualiza la tabla de ventas en la UI
 */
function actualizarTablaVentas(ventas) {
    const tbody = document.querySelector('#tablaVentas tbody');
    if (!tbody) return;

    tbody.innerHTML = '';
    
    ventas.forEach(venta => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${venta.numeroVenta}</td>
            <td>${venta.clienteNombre}</td>
            <td>${new Date(venta.fechaVenta).toLocaleDateString()}</td>
            <td>$${venta.total}</td>
            <td><span class="badge bg-${getEstadoColor(venta.estado)}">${venta.estado}</span></td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="verDetalleVenta(${venta.id})">Ver</button>
                <button class="btn btn-sm btn-success" onclick="cambiarEstadoVenta(${venta.id})">Cambiar Estado</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

/**
 * Actualiza el resumen del día en la UI
 */
function actualizarResumenDelDia(resumen) {
    const elementos = {
        totalVentas: document.getElementById('totalVentas'),
        totalIngresos: document.getElementById('totalIngresos'),
        ventasPendientes: document.getElementById('ventasPendientes'),
        ventasConfirmadas: document.getElementById('ventasConfirmadas')
    };

    if (elementos.totalVentas) elementos.totalVentas.textContent = resumen.totalVentas || 0;
    if (elementos.totalIngresos) elementos.totalIngresos.textContent = `$${resumen.totalIngresos || 0}`;
    if (elementos.ventasPendientes) elementos.ventasPendientes.textContent = resumen.ventasPendientes || 0;
    if (elementos.ventasConfirmadas) elementos.ventasConfirmadas.textContent = resumen.ventasConfirmadas || 0;
}

/**
 * Obtiene el color del badge según el estado
 */
function getEstadoColor(estado) {
    const colores = {
        'PENDIENTE': 'warning',
        'CONFIRMADA': 'info',
        'EN_PREPARACION': 'primary',
        'ENVIADA': 'secondary',
        'ENTREGADA': 'success',
        'CANCELADA': 'danger'
    };
    return colores[estado] || 'secondary';
}

/**
 * Ver detalle de una venta
 */
async function verDetalleVenta(id) {
    try {
        const venta = await ventasAPI.obtenerVenta(id);
        console.log('Detalle de venta:', venta);
        
        // Aquí puedes mostrar un modal con los detalles de la venta
        mostrarModalDetalleVenta(venta.data);
    } catch (error) {
        console.error('Error al obtener detalle de venta:', error);
        alert('Error al obtener los detalles de la venta');
    }
}

/**
 * Cambiar estado de una venta
 */
async function cambiarEstadoVenta(id) {
    const nuevoEstado = prompt('Ingrese el nuevo estado (PENDIENTE, CONFIRMADA, EN_PREPARACION, ENVIADA, ENTREGADA, CANCELADA):');
    
    if (!nuevoEstado) return;

    try {
        const resultado = await ventasAPI.actualizarEstadoVenta(id, nuevoEstado);
        console.log('Estado actualizado:', resultado);
        
        if (resultado.success) {
            alert('Estado actualizado correctamente');
            cargarVentasPendientes(); // Recargar la lista
        } else {
            alert('Error al actualizar el estado: ' + resultado.message);
        }
    } catch (error) {
        console.error('Error al cambiar estado:', error);
        alert('Error al cambiar el estado de la venta');
    }
}

/**
 * Muestra un modal con los detalles de la venta
 */
function mostrarModalDetalleVenta(venta) {
    // Aquí puedes implementar la lógica para mostrar un modal
    // con los detalles completos de la venta
    console.log('Mostrando modal para venta:', venta);
}

// Exportar para uso global
window.ventasAPI = ventasAPI;
window.cargarVentasPendientes = cargarVentasPendientes;
window.mostrarResumenDelDia = mostrarResumenDelDia;
window.verDetalleVenta = verDetalleVenta;
window.cambiarEstadoVenta = cambiarEstadoVenta;
