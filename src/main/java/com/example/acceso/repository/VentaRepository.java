package com.example.acceso.repository;

import com.example.acceso.model.Venta;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public interface VentaRepository extends JpaRepository<Venta, Long> {

    /**
     * Busca una venta por su número único
     */
    Optional<Venta> findByNumeroVenta(String numeroVenta);

    /**
     * Busca ventas por estado
     */
    Page<Venta> findByEstadoOrderByFechaVentaDesc(String estado, Pageable pageable);

    /**
     * Busca ventas por nombre del cliente (búsqueda parcial)
     */
    @Query("SELECT v FROM Venta v WHERE v.clienteNombre LIKE %:nombre% ORDER BY v.fechaVenta DESC")
    Page<Venta> findByClienteNombreContaining(@Param("nombre") String nombre, Pageable pageable);

    /**
     * Busca ventas por teléfono del cliente
     */
    @Query("SELECT v FROM Venta v WHERE v.clienteTelefono LIKE %:telefono% ORDER BY v.fechaVenta DESC")
    List<Venta> findByClienteTelefonoContaining(@Param("telefono") String telefono);

    /**
     * Busca ventas por rango de fechas
     */
    @Query("SELECT v FROM Venta v WHERE v.fechaVenta BETWEEN :fechaInicio AND :fechaFin ORDER BY v.fechaVenta DESC")
    Page<Venta> findByFechaVentaBetween(@Param("fechaInicio") LocalDateTime fechaInicio, 
                                       @Param("fechaFin") LocalDateTime fechaFin, 
                                       Pageable pageable);

    /**
     * Busca ventas por método de pago
     */
    Page<Venta> findByMetodoPagoOrderByFechaVentaDesc(String metodoPago, Pageable pageable);

    /**
     * Obtiene el total de ventas por estado
     */
    @Query("SELECT COUNT(v) FROM Venta v WHERE v.estado = :estado")
    long countByEstado(@Param("estado") String estado);

    /**
     * Obtiene la suma total de ventas por estado
     */
    @Query("SELECT COALESCE(SUM(v.total), 0) FROM Venta v WHERE v.estado = :estado")
    Double sumTotalByEstado(@Param("estado") String estado);

    /**
     * Obtiene ventas del día actual
     */
    @Query("SELECT v FROM Venta v WHERE v.fechaVenta >= :inicioDia AND v.fechaVenta < :finDia ORDER BY v.fechaVenta DESC")
    List<Venta> findVentasDelDia(@Param("inicioDia") LocalDateTime inicioDia, @Param("finDia") LocalDateTime finDia);

    /**
     * Obtiene las ventas más recientes
     */
    List<Venta> findTop10ByOrderByFechaVentaDesc();

    /**
     * Genera el próximo número de venta
     */
    @Query("SELECT MAX(CAST(SUBSTRING(v.numeroVenta, 4) AS int)) FROM Venta v WHERE v.numeroVenta LIKE 'VEN%'")
    Optional<Integer> findMaxNumeroVenta();

    /**
     * Busca ventas con filtros múltiples
     */
    @Query("SELECT v FROM Venta v WHERE " +
           "(:estado IS NULL OR v.estado = :estado) AND " +
           "(:metodoPago IS NULL OR v.metodoPago = :metodoPago) AND " +
           "(:cliente IS NULL OR v.clienteNombre LIKE %:cliente%) AND " +
           "(:fechaInicio IS NULL OR v.fechaVenta >= :fechaInicio) AND " +
           "(:fechaFin IS NULL OR v.fechaVenta <= :fechaFin) " +
           "ORDER BY v.fechaVenta DESC")
    Page<Venta> findVentasConFiltros(@Param("estado") String estado,
                                    @Param("metodoPago") String metodoPago,
                                    @Param("cliente") String cliente,
                                    @Param("fechaInicio") LocalDateTime fechaInicio,
                                    @Param("fechaFin") LocalDateTime fechaFin,
                                    Pageable pageable);
    List<Venta> findAllByOrderByFechaVentaDesc();

    // ==========================================================
    // MÉTODOS ADICIONALES PARA LAS APIs
    // ==========================================================

    /**
     * Lista ventas con filtros avanzados para APIs
     */
    @Query("SELECT v FROM Venta v WHERE " +
           "(:estado IS NULL OR v.estado = :estado) AND " +
           "(:cliente IS NULL OR v.clienteNombre LIKE %:cliente%) AND " +
           "(:fechaInicio IS NULL OR v.fechaVenta >= :fechaInicio) AND " +
           "(:fechaFin IS NULL OR v.fechaVenta <= :fechaFin) " +
           "ORDER BY v.fechaVenta DESC")
    Page<Venta> findAllWithFilters(@Param("estado") String estado,
                                  @Param("cliente") String cliente,
                                  @Param("fechaInicio") LocalDateTime fechaInicio,
                                  @Param("fechaFin") LocalDateTime fechaFin,
                                  Pageable pageable);

    /**
     * Busca ventas por cliente (case insensitive)
     */
    Page<Venta> findByClienteNombreContainingIgnoreCase(String cliente, Pageable pageable);

    /**
     * Obtiene ventas por estado
     */
    Page<Venta> findByEstado(String estado, Pageable pageable);

    /**
     * Obtiene ventas por rango de fechas (sin paginación)
     */
    List<Venta> findByFechaVentaBetween(LocalDateTime fechaInicio, LocalDateTime fechaFin);

    /**
     * Obtiene productos más vendidos
     */
    @Query("SELECT p.nombre as nombreProducto, " +
           "SUM(vd.cantidad) as totalVendido, " +
           "SUM(vd.subtotal) as totalIngresos " +
           "FROM VentaDetalle vd " +
           "JOIN vd.venta v " +
           "JOIN vd.producto p " +
           "WHERE v.fechaVenta BETWEEN :fechaInicio AND :fechaFin " +
           "GROUP BY p.id, p.nombre " +
           "ORDER BY totalVendido DESC")
    List<Map<String, Object>> findProductosMasVendidos(@Param("fechaInicio") LocalDateTime fechaInicio,
                                                      @Param("fechaFin") LocalDateTime fechaFin,
                                                      Pageable pageable);
}
