package com.example.acceso.controller;

import com.example.acceso.model.Producto;
import com.example.acceso.service.ProductoService;
import com.example.acceso.service.ReniecService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault; // Para poner el tamaño de página por defecto
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam; // ¡Necesario para capturar los filtros!
import org.springframework.web.bind.annotation.RestController;

/**
 * Controlador REST para los endpoints públicos que no requieren autenticación.
 */
@RestController
@RequestMapping("/api/public")
public class PublicApiController {

    private final ProductoService productoService;
    private final ReniecService reniecService;

    public PublicApiController(ProductoService productoService, ReniecService reniecService) {
        this.productoService = productoService;
        this.reniecService = reniecService;
    }

    /**
     * Devuelve una lista paginada y FILTRADA de productos activos para el catálogo.
     * * @param categoria Nombre de la categoría a filtrar (ej: "Tortas").
     * @param orden Criterio de ordenamiento (ej: "precio-asc").
     * @param pageable Objeto de paginación inyectado por Spring.
     * @return Una página de productos.
     */
    @GetMapping("/productos")
    public ResponseEntity<Page<Producto>> listarProductosPublicos(
            // CRÍTICO: Capturar los parámetros de la URL
            @RequestParam(required = false) String categoria,
            @RequestParam(required = false) String orden,
            @PageableDefault(size = 50) Pageable pageable // Aumentado a 50 productos por página
    ) {
        // CRÍTICO: Llamar al método del servicio que maneja el filtro y el orden
        Page<Producto> productos = productoService.getCatalogoProductos(categoria, orden, pageable);

        return ResponseEntity.ok(productos);
    }

    /**
     * Endpoint público para consultar datos de RENIEC por DNI
     */
    @GetMapping("/reniec/consultar-dni")
    public ResponseEntity<?> consultarDniPublico(@RequestParam String dni) {
        try {
            if (dni == null || dni.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(java.util.Map.of(
                        "success", false,
                        "message", "El DNI es requerido"));
            }

            var datos = reniecService.buscarPorDni(dni);
            if (datos != null && !datos.isEmpty()) {
                return ResponseEntity.ok(java.util.Map.of(
                        "success", true,
                        "data", datos));
            }
            return ResponseEntity.ok(java.util.Map.of(
                    "success", false,
                    "message", "No se encontraron datos para el DNI proporcionado"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(java.util.Map.of(
                    "success", false,
                    "message", e.getMessage()));
        }
    }
}