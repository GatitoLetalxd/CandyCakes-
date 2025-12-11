package com.example.acceso.service;

import com.example.acceso.model.Producto;
import com.example.acceso.model.Venta;
import com.example.acceso.model.VentaDetalle;
import com.example.acceso.repository.VentaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.HashMap;

@Service
@Transactional
public class VentaService {

    @Autowired
    private VentaRepository ventaRepository;

    @Autowired
    private VentaJsonService ventaJsonService;

    // ProductoService se usa implícitamente a través de JPA

    /**
     * Procesa una nueva venta desde el carrito
     */
    public Venta procesarVenta(Venta venta) {
    try {
        System.out.println("=== INICIANDO PROCESO DE VENTA ===");
        System.out.println("Cliente: " + venta.getClienteNombre());
        
        // Validar que hay detalles
        if (venta.getDetalles() == null || venta.getDetalles().isEmpty()) {
            throw new RuntimeException("La venta no tiene productos");
        }
        
        // Establecer fecha de venta si no está establecida
        if (venta.getFechaVenta() == null) {
            venta.setFechaVenta(LocalDateTime.now());
        }
        
        // Establecer estado por defecto si no existe
        if (venta.getEstado() == null || venta.getEstado().isEmpty()) {
            venta.setEstado("PENDIENTE");
        }
        
        // SOLUCIÓN: Generar un número temporal único antes del primer guardado
        String numeroTemporal = "TEMP-" + System.currentTimeMillis();
        venta.setNumeroVenta(numeroTemporal);
        
        System.out.println("Guardando venta con número temporal: " + numeroTemporal);
        
        // Guardar la venta para obtener el id autoincremental
        Venta ventaGuardada = ventaRepository.save(venta);
        
        System.out.println("✓ Venta guardada con ID: " + ventaGuardada.getId());
        
        // Asignar el número de venta definitivo
        String numeroVentaDefinitivo = "V" + ventaGuardada.getId();
        ventaGuardada.setNumeroVenta(numeroVentaDefinitivo);
        
        System.out.println("Actualizando número de venta: " + numeroVentaDefinitivo);
        
        // Guardar nuevamente para actualizar el número de venta en la BD
        ventaGuardada = ventaRepository.save(ventaGuardada);
        
        System.out.println(" Número de venta actualizado");
        
        // Actualizar stock de productos
        System.out.println("Actualizando stock de productos...");
        actualizarStockProductos(venta.getDetalles());
        
        // Guardar venta en archivo JSON
        System.out.println("Guardando venta en archivo JSON...");
        try {
            ventaJsonService.guardarVenta(ventaGuardada);
        } catch (Exception e) {
            System.err.println("Advertencia: No se pudo guardar la venta en JSON: " + e.getMessage());
            // No lanzar excepción para no interrumpir el flujo principal
        }
        
        System.out.println("=== VENTA PROCESADA EXITOSAMENTE ===");
        System.out.println("ID: " + ventaGuardada.getId());
        System.out.println("Número: " + ventaGuardada.getNumeroVenta());
        
        return ventaGuardada;
        
    } catch (Exception e) {
        System.err.println("=== ERROR AL PROCESAR VENTA ===");
        System.err.println("Tipo: " + e.getClass().getSimpleName());
        System.err.println("Mensaje: " + e.getMessage());
        e.printStackTrace();
        throw new RuntimeException("Error al procesar la venta: " + e.getMessage(), e);
    }
}

    /**
     * Calcula los totales de la venta
     */
    private void calcularTotales(Venta venta) {
        BigDecimal subtotal = BigDecimal.ZERO;
        
        if (venta.getDetalles() != null) {
            for (VentaDetalle detalle : venta.getDetalles()) {
                subtotal = subtotal.add(detalle.getSubtotal());
            }
        }
        
        venta.setSubtotal(subtotal);
        
        BigDecimal costoEnvio = venta.getCostoEnvio() != null ? venta.getCostoEnvio() : BigDecimal.ZERO;
        venta.setTotal(subtotal.add(costoEnvio));
    }

    /**
     * Actualiza el stock de los productos vendidos
     */
    private void actualizarStockProductos(List<VentaDetalle> detalles) {
        for (VentaDetalle detalle : detalles) {
            Producto producto = detalle.getProducto();
            int nuevoStock = producto.getStock() - detalle.getCantidad();
            
            if (nuevoStock < 0) {
                throw new RuntimeException("Stock insuficiente para el producto: " + producto.getNombre());
            }
            
            producto.setStock(nuevoStock);
            // El producto ya está actualizado en memoria, no necesitamos guardarlo explícitamente
        }
    }

    /**
     * Obtiene todas las ventas paginadas
     */
    @Transactional(readOnly = true)
    public Page<Venta> listarVentas(Pageable pageable) {

        return ventaRepository.findAll(pageable);
    }

    /**
     * Busca una venta por ID
     */
    @Transactional(readOnly = true)
    public Optional<Venta> buscarPorId(Long id) {
        return ventaRepository.findById(id);
    }

    /**
     * Busca una venta por número de venta
     */
    @Transactional(readOnly = true)
    public Optional<Venta> buscarPorNumeroVenta(String numeroVenta) {
        return ventaRepository.findByNumeroVenta(numeroVenta);
    }

    /**
     * Busca ventas por estado
     */
    @Transactional(readOnly = true)
    public Page<Venta> buscarPorEstado(String estado, Pageable pageable) {
        return ventaRepository.findByEstadoOrderByFechaVentaDesc(estado, pageable);
    }

    /**
     * Busca ventas por nombre del cliente
     */
    @Transactional(readOnly = true)
    public Page<Venta> buscarPorCliente(String nombreCliente, Pageable pageable) {
        return ventaRepository.findByClienteNombreContaining(nombreCliente, pageable);
    }

    /**
     * Busca ventas por rango de fechas
     */
    @Transactional(readOnly = true)
    public Page<Venta> buscarPorFechas(LocalDateTime fechaInicio, LocalDateTime fechaFin, Pageable pageable) {
        return ventaRepository.findByFechaVentaBetween(fechaInicio, fechaFin, pageable);
    }

    /**
     * Actualiza el estado de una venta
     */
    public Venta actualizarEstado(Long idVenta, String nuevoEstado) {
        Venta venta = ventaRepository.findById(idVenta)
                .orElseThrow(() -> new RuntimeException("Venta no encontrada"));
        
        venta.setEstado(nuevoEstado);
        
        // Si el estado es ENTREGADA, establecer fecha de entrega
        if ("ENTREGADA".equals(nuevoEstado) && venta.getFechaEntrega() == null) {
            venta.setFechaEntrega(LocalDateTime.now());
        }
        
        Venta ventaActualizada = ventaRepository.save(venta);
        
        // Actualizar también en JSON
        try {
            ventaJsonService.guardarVenta(ventaActualizada);
        } catch (Exception e) {
            System.err.println("Advertencia: No se pudo actualizar la venta en JSON: " + e.getMessage());
        }
        
        return ventaActualizada;
    }

    /**
     * Obtiene estadísticas de ventas
     */
    @Transactional(readOnly = true)
    public VentaEstadisticas obtenerEstadisticas() {
        try {
            VentaEstadisticas estadisticas = new VentaEstadisticas();
            
            estadisticas.setTotalVentas(ventaRepository.count());
            estadisticas.setVentasPendientes(ventaRepository.countByEstado("PENDIENTE"));
            estadisticas.setVentasConfirmadas(ventaRepository.countByEstado("CONFIRMADA"));
            estadisticas.setVentasEntregadas(ventaRepository.countByEstado("ENTREGADA"));
            
            Double totalIngresos = ventaRepository.sumTotalByEstado("ENTREGADA");
            estadisticas.setTotalIngresos(totalIngresos != null ? BigDecimal.valueOf(totalIngresos) : BigDecimal.ZERO);
            
            // Calcular ventas del día usando rangos de fecha
            LocalDateTime inicioDia = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0).withNano(0);
            LocalDateTime finDia = inicioDia.plusDays(1);
            estadisticas.setVentasDelDia(ventaRepository.findVentasDelDia(inicioDia, finDia));
            
            return estadisticas;
        } catch (Exception e) {
            System.err.println("Error al obtener estadísticas: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Error al obtener estadísticas de ventas", e);
        }
    }

    /**
     * Obtiene las ventas más recientes
     */
    @Transactional(readOnly = true)
    public List<Venta> obtenerVentasRecientes() {
        return ventaRepository.findTop10ByOrderByFechaVentaDesc();
    }

    /* Obtiene todas las ventas ordenadas por fecha descendente
     */
    @Transactional(readOnly = true)
    public List<Venta> listarTodasVentas() {
        return ventaRepository.findAllByOrderByFechaVentaDesc();
    }

    /**
     * Clase interna para estadísticas
     */
    public static class VentaEstadisticas {
        private long totalVentas;
        private long ventasPendientes;
        private long ventasConfirmadas;
        private long ventasEntregadas;
        private BigDecimal totalIngresos;
        private List<Venta> ventasDelDia;

        // Getters y Setters
        public long getTotalVentas() {
            return totalVentas;
        }

        public void setTotalVentas(long totalVentas) {
            this.totalVentas = totalVentas;
        }

        public long getVentasPendientes() {
            return ventasPendientes;
        }

        public void setVentasPendientes(long ventasPendientes) {
            this.ventasPendientes = ventasPendientes;
        }

        public long getVentasConfirmadas() {
            return ventasConfirmadas;
        }

        public void setVentasConfirmadas(long ventasConfirmadas) {
            this.ventasConfirmadas = ventasConfirmadas;
        }

        public long getVentasEntregadas() {
            return ventasEntregadas;
        }

        public void setVentasEntregadas(long ventasEntregadas) {
            this.ventasEntregadas = ventasEntregadas;
        }

        public BigDecimal getTotalIngresos() {
            return totalIngresos;
        }

        public void setTotalIngresos(BigDecimal totalIngresos) {
            this.totalIngresos = totalIngresos;
        }

        public List<Venta> getVentasDelDia() {
            return ventasDelDia;
        }

        public void setVentasDelDia(List<Venta> ventasDelDia) {
            this.ventasDelDia = ventasDelDia;
        }
    }

    // ==========================================================
    // MÉTODOS ADICIONALES PARA LAS APIs
    // ==========================================================

    /**
     * Lista ventas con filtros avanzados
     */
    @Transactional(readOnly = true)
    public Page<Venta> listarVentasConFiltros(String estado, String cliente, String fechaInicio, String fechaFin, Pageable pageable) {
        LocalDateTime inicio = fechaInicio != null ? 
            LocalDateTime.parse(fechaInicio + " 00:00:00", DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) : null;
        LocalDateTime fin = fechaFin != null ? 
            LocalDateTime.parse(fechaFin + " 23:59:59", DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) : null;
        
        return ventaRepository.findAllWithFilters(estado, cliente, inicio, fin, pageable);
    }

    /**
     * Obtiene una venta por ID
     */
    @Transactional(readOnly = true)
    public Optional<Venta> obtenerVentaPorId(Long id) {
        return ventaRepository.findById(id);
    }

    /**
     * Actualiza una venta existente
     */
    @Transactional
    public Venta actualizarVenta(Venta venta) {
        Venta ventaActualizada = ventaRepository.save(venta);
        
        // Actualizar también en JSON
        try {
            ventaJsonService.guardarVenta(ventaActualizada);
        } catch (Exception e) {
            System.err.println("Advertencia: No se pudo actualizar la venta en JSON: " + e.getMessage());
        }
        
        return ventaActualizada;
    }

    /**
     * Busca ventas por cliente
     */
    @Transactional(readOnly = true)
    public Page<Venta> buscarVentasPorCliente(String cliente, Pageable pageable) {
        return ventaRepository.findByClienteNombreContainingIgnoreCase(cliente, pageable);
    }

    /**
     * Obtiene ventas por estado
     */
    @Transactional(readOnly = true)
    public Page<Venta> obtenerVentasPorEstado(String estado, Pageable pageable) {
        return ventaRepository.findByEstado(estado, pageable);
    }

    /**
     * Obtiene estadísticas de ventas
     */
    @Transactional(readOnly = true)
    public Map<String, Object> obtenerEstadisticasVentas(String fechaInicio, String fechaFin) {
        Map<String, Object> estadisticas = new HashMap<>();
        
        LocalDateTime inicio = fechaInicio != null ? 
            LocalDateTime.parse(fechaInicio + " 00:00:00", DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) :
            LocalDateTime.now().withHour(0).withMinute(0).withSecond(0);
            
        LocalDateTime fin = fechaFin != null ? 
            LocalDateTime.parse(fechaFin + " 23:59:59", DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) :
            LocalDateTime.now().withHour(23).withMinute(59).withSecond(59);

        // Total de ventas en el período
        List<Venta> ventas = ventaRepository.findByFechaVentaBetween(inicio, fin);
        estadisticas.put("totalVentas", ventas.size());

        // Total de ingresos
        BigDecimal totalIngresos = ventas.stream()
            .map(Venta::getTotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        estadisticas.put("totalIngresos", totalIngresos);

        // Ventas por estado
        Map<String, Long> ventasPorEstado = new HashMap<>();
        ventas.stream()
            .map(Venta::getEstado)
            .forEach(estado -> ventasPorEstado.merge(estado, 1L, Long::sum));
        estadisticas.put("ventasPorEstado", ventasPorEstado);

        // Promedio de venta
        if (!ventas.isEmpty()) {
            BigDecimal promedioVenta = totalIngresos.divide(BigDecimal.valueOf(ventas.size()), 2, java.math.RoundingMode.HALF_UP);
            estadisticas.put("promedioVenta", promedioVenta);
        } else {
            estadisticas.put("promedioVenta", BigDecimal.ZERO);
        }

        return estadisticas;
    }

    /**
     * Obtiene resumen de ventas del día
     */
    @Transactional(readOnly = true)
    public Map<String, Object> obtenerResumenVentasDelDia() {
        Map<String, Object> resumen = new HashMap<>();
        
        LocalDateTime inicioDia = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0);
        LocalDateTime finDia = LocalDateTime.now().withHour(23).withMinute(59).withSecond(59);
        
        List<Venta> ventasDelDia = ventaRepository.findByFechaVentaBetween(inicioDia, finDia);
        
        resumen.put("totalVentas", ventasDelDia.size());
        
        BigDecimal totalIngresos = ventasDelDia.stream()
            .map(Venta::getTotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        resumen.put("totalIngresos", totalIngresos);
        
        // Ventas pendientes
        long ventasPendientes = ventasDelDia.stream()
            .filter(v -> "PENDIENTE".equals(v.getEstado()))
            .count();
        resumen.put("ventasPendientes", ventasPendientes);
        
        // Ventas confirmadas
        long ventasConfirmadas = ventasDelDia.stream()
            .filter(v -> "CONFIRMADA".equals(v.getEstado()))
            .count();
        resumen.put("ventasConfirmadas", ventasConfirmadas);
        
        return resumen;
    }

    /**
     * Obtiene productos más vendidos
     */
    @Transactional(readOnly = true)
    public List<Map<String, Object>> obtenerProductosMasVendidos(String fechaInicio, String fechaFin, int limit) {
        LocalDateTime inicio = fechaInicio != null ? 
            LocalDateTime.parse(fechaInicio + " 00:00:00", DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) :
            LocalDateTime.now().minusMonths(1);
            
        LocalDateTime fin = fechaFin != null ? 
            LocalDateTime.parse(fechaFin + " 23:59:59", DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) :
            LocalDateTime.now();

        Pageable pageable = PageRequest.of(0, limit);
        return ventaRepository.findProductosMasVendidos(inicio, fin, pageable);
    }
}
