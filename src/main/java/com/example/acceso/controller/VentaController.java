package com.example.acceso.controller;

import com.example.acceso.model.Venta;
import com.example.acceso.model.VentaDetalle;
import com.example.acceso.model.VentaListDTO;
import com.example.acceso.model.Producto;
import com.example.acceso.service.VentaService;
import com.example.acceso.service.ProductoService;
import com.example.acceso.service.ReniecService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.beans.factory.annotation.Value;
import java.util.HashMap;
import java.util.Map;
import java.util.ArrayList;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Controller
public class VentaController {

    @Autowired
    private VentaService ventaService;

    @Autowired
    private ProductoService productoService;

    @Autowired
    private ReniecService reniecService;

    @Value("${file.upload-dir:./fotos/}")
    private String uploadDir;

    @Value("${comprobante.upload-dir:./src/main/resources/static/comprobantes/}")
    private String comprobanteDir;

    /**
     * Obtiene todas las ventas para DataTables
     */
    @GetMapping("/api/ventas")
    @ResponseBody
    public ResponseEntity<?> listarTodasVentas() {
        try {
            System.out.println("=== CONSULTANDO TODAS LAS VENTAS ===");

            List<Venta> ventas = ventaService.listarTodasVentas();

            System.out.println("Total de ventas encontradas: " + ventas.size());

            // Convertir a DTO para evitar problemas de serialización
            List<VentaListDTO> ventasDTO = ventas.stream()
                    .map(v -> new VentaListDTO(
                            v.getId(),
                            v.getNumeroVenta(),
                            v.getClienteNombre(),
                            v.getClienteTelefono(),
                            v.getClienteEmail(),
                            v.getFechaVenta(),
                            v.getTotal(),
                            v.getEstado(),
                            v.getMetodoPago()))
                    .collect(java.util.stream.Collectors.toList());

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("content", ventasDTO);
            response.put("recordsTotal", ventasDTO.size());
            response.put("recordsFiltered", ventasDTO.size());

            System.out.println("Enviando " + ventasDTO.size() + " ventas");

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            System.err.println("ERROR al listar ventas: " + e.getMessage());
            e.printStackTrace();

            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            errorResponse.put("content", new ArrayList<>());

            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    /**
     * Muestra la página de gestión de ventas (pública)
     */
    @GetMapping("/ventas")
    public String mostrarVentas(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String estado,
            @RequestParam(required = false) String cliente,
            Model model) {

        Pageable pageable = PageRequest.of(page, size);
        Page<Venta> ventas;

        if (estado != null && !estado.isEmpty()) {
            ventas = ventaService.buscarPorEstado(estado, pageable);
        } else if (cliente != null && !cliente.isEmpty()) {
            ventas = ventaService.buscarPorCliente(cliente, pageable);
        } else {
            ventas = ventaService.listarVentas(pageable);
        }

        // Obtener estadísticas
        VentaService.VentaEstadisticas estadisticas = ventaService.obtenerEstadisticas();

        model.addAttribute("ventas", ventas);
        model.addAttribute("estadisticas", estadisticas);
        model.addAttribute("estadoFiltro", estado);
        model.addAttribute("clienteFiltro", cliente);
        model.addAttribute("currentPage", page);
        model.addAttribute("totalPages", ventas.getTotalPages());

        return "ventas";
    }

    @GetMapping("/api/ventas/estadisticas")
    @ResponseBody
    public ResponseEntity<?> obtenerEstadisticas() {
        try {
            VentaService.VentaEstadisticas estadisticas = ventaService.obtenerEstadisticas();

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("totalVentas", estadisticas.getTotalVentas());
            response.put("ventasPendientes", estadisticas.getVentasPendientes());
            response.put("ventasConfirmadas", estadisticas.getVentasConfirmadas());
            response.put("ventasEntregadas", estadisticas.getVentasEntregadas());
            response.put("totalIngresos", estadisticas.getTotalIngresos());
            response.put("ventasDelDia", estadisticas.getVentasDelDia());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @GetMapping("/api/ventas/{id}")
    @ResponseBody
    public ResponseEntity<?> obtenerVentaPorId(@PathVariable Long id) {
        try {
            System.out.println("=== OBTENIENDO VENTA ID: " + id + " ===");
            Optional<Venta> ventaOpt = ventaService.buscarPorId(id);

            if (ventaOpt.isPresent()) {
                Venta venta = ventaOpt.get();
                
                // Forzar la carga de los detalles y productos (solucionar Lazy Loading)
                if (venta.getDetalles() != null) {
                    venta.getDetalles().forEach(detalle -> {
                        // Acceder al producto para forzar su carga
                        if (detalle.getProducto() != null) {
                            detalle.getProducto().getNombre(); // Forzar carga del producto
                        }
                    });
                    System.out.println("✓ Detalles cargados: " + venta.getDetalles().size());
                }
                
                System.out.println("✓ Venta encontrada: " + venta.getNumeroVenta());
                System.out.println("✓ Cliente: " + venta.getClienteNombre());
                System.out.println("✓ Total: " + venta.getTotal());
                
                return ResponseEntity.ok(venta);
            } else {
                System.err.println("✗ Venta no encontrada con ID: " + id);
                return ResponseEntity.notFound().build();
            }

        } catch (Exception e) {
            System.err.println("✗ Error al obtener venta: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    /**
     * Muestra la página de gestión de ventas (administrativa)
     */
    @GetMapping("/ventas/listar")
    public String mostrarVentasAdmin(Model model) {
        return "ventas";
    }

    /**
     * Muestra la página para procesar una nueva venta
     */
    @GetMapping("/ventas/nueva")
    public String mostrarNuevaVenta(Model model) {
        model.addAttribute("venta", new Venta());
        return "nueva-venta";
    }

    /**
     * Endpoint de prueba para verificar productos disponibles
     */
    @GetMapping("/api/public/productos/verificar")
    @ResponseBody
    public ResponseEntity<?> verificarProductos() {
        try {
            // Usar el endpoint público existente para obtener productos
            Pageable pageable = PageRequest.of(0, 1000); // Obtener hasta 1000 productos
            Page<Producto> productosPage = productoService.getCatalogoProductos(null, null, pageable);
            List<Producto> productos = productosPage.getContent();

            Map<String, Object> response = new HashMap<>();
            response.put("total", productos.size());
            response.put("productos", productos.stream().map(p -> {
                Map<String, Object> prod = new HashMap<>();
                prod.put("id", p.getId());
                prod.put("nombre", p.getNombre());
                prod.put("estado", p.getEstado());
                prod.put("precio", p.getPrecio());
                return prod;
            }).collect(java.util.stream.Collectors.toList()));

            // Agregar información de debug
            response.put("debug", Map.of(
                    "ids_disponibles",
                    productos.stream().map(Producto::getId).collect(java.util.stream.Collectors.toList()),
                    "productos_activos", productos.stream().filter(p -> p.getEstado() == 1).count(),
                    "productos_inactivos", productos.stream().filter(p -> p.getEstado() == 0).count()));

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Endpoint para diagnosticar problemas de integridad de datos
     */
    @GetMapping("/api/public/diagnostico/integridad")
    @ResponseBody
    public ResponseEntity<?> diagnosticarIntegridadDatos() {
        try {
            Map<String, Object> diagnostico = new HashMap<>();

            // Verificar productos con categorías inexistentes
            List<Map<String, Object>> productosProblematicos = new ArrayList<>();
            Pageable pageable = PageRequest.of(0, 1000);
            Page<Producto> productosPage = productoService.getCatalogoProductos(null, null, pageable);
            List<Producto> productos = productosPage.getContent();

            for (Producto producto : productos) {
                try {
                    // Intentar acceder a la categoría para detectar problemas
                    if (producto.getCategoria() == null) {
                        productosProblematicos.add(Map.of(
                                "id", producto.getId(),
                                "nombre", producto.getNombre(),
                                "problema", "Categoría nula"));
                    }
                } catch (Exception e) {
                    productosProblematicos.add(Map.of(
                            "id", producto.getId(),
                            "nombre", producto.getNombre(),
                            "problema", "Error al acceder a categoría: " + e.getMessage()));
                }
            }

            diagnostico.put("productos_problematicos", productosProblematicos);
            diagnostico.put("total_productos", productos.size());
            diagnostico.put("productos_con_problemas", productosProblematicos.size());

            return ResponseEntity.ok(diagnostico);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Endpoint para verificar un producto específico por ID
     */
    @GetMapping("/api/public/productos/verificar/{id}")
    @ResponseBody
    public ResponseEntity<?> verificarProductoPorId(@PathVariable Long id) {
        try {
            Optional<Producto> productoOpt = productoService.obtenerProductoPorId(id);
            if (productoOpt.isPresent()) {
                Producto producto = productoOpt.get();
                Map<String, Object> response = new HashMap<>();
                response.put("existe", true);
                response.put("producto", Map.of(
                        "id", producto.getId(),
                        "nombre", producto.getNombre(),
                        "estado", producto.getEstado(),
                        "precio", producto.getPrecio()));
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.ok(Map.of("existe", false, "id_buscado", id));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Procesa una nueva venta desde el carrito (público - sin autenticación)
     */
    @PostMapping("/api/public/ventas/procesar")
    @ResponseBody
    public ResponseEntity<?> procesarVentaPublica(@RequestBody VentaRequest request) {
        try {
            // Validar monto mínimo de 30 soles
            BigDecimal montoMinimo = new BigDecimal("30.00");
            BigDecimal subtotalCalculado = BigDecimal.ZERO;
            
            // Calcular subtotal antes de procesar
            for (CarritoItem item : request.getCarrito()) {
                subtotalCalculado = subtotalCalculado.add(
                    item.getPrecio().multiply(BigDecimal.valueOf(item.getCantidad()))
                );
            }
            
            if (subtotalCalculado.compareTo(montoMinimo) < 0) {
                return ResponseEntity.badRequest()
                    .body(new VentaResponse(false, "El monto mínimo para realizar un pedido es de S/ 30.00. Por favor, agrega más productos a tu carrito.", null));
            }
            
            Venta venta = new Venta();
            venta.setClienteNombre(request.getClienteNombre());
            venta.setClienteTelefono(request.getClienteTelefono());
            venta.setClienteEmail(request.getClienteEmail());
            venta.setDireccionEntrega(request.getDireccionEntrega());
            venta.setMetodoPago("PENDIENTE"); // Estado por defecto para ventas públicas
            venta.setObservaciones(request.getObservaciones());
            venta.setCostoEnvio(request.getCostoEnvio() != null ? request.getCostoEnvio() : new BigDecimal("5.00"));
            venta.setEstado("PENDIENTE"); // Estado inicial

            // Procesar detalles del carrito
            BigDecimal subtotal = BigDecimal.ZERO;
            if (venta.getDetalles() == null) {
                venta.setDetalles(new ArrayList<>());
            }

            for (CarritoItem item : request.getCarrito()) {
                System.out.println("Buscando producto con ID: " + item.getId() + " (tipo: "
                        + item.getId().getClass().getSimpleName() + ")");

                Optional<Producto> productoOpt = productoService.obtenerProductoPorId(item.getId());
                if (productoOpt.isPresent()) {
                    Producto producto = productoOpt.get();
                    System.out.println(
                            "Producto encontrado: " + producto.getNombre() + " (ID: " + producto.getId() + ")");

                    VentaDetalle detalle = new VentaDetalle(
                            venta,
                            producto,
                            item.getCantidad(),
                            item.getPrecio(),
                            item.getOpcion(),
                            item.getTipo());

                    venta.getDetalles().add(detalle);
                    subtotal = subtotal.add(detalle.getSubtotal());
                } else {
                    System.out.println("ERROR: Producto con ID " + item.getId() + " no encontrado en la base de datos");
                    throw new RuntimeException(
                            "Producto con ID " + item.getId() + " no encontrado en la base de datos");
                }
            }

            venta.setSubtotal(subtotal);
            venta.setTotal(subtotal.add(venta.getCostoEnvio()));

            Venta ventaGuardada = ventaService.procesarVenta(venta);

            // Generar número de venta incremental tipo "V1", "V2", ...
            String numeroVentaSimple = "V" + ventaGuardada.getId(); // id autoincremental

            return ResponseEntity.ok().body(new VentaResponse(true, "Venta procesada exitosamente", numeroVentaSimple));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new VentaResponse(false, e.getMessage(), null));
        }
    }

    /**
     * Procesa una nueva venta desde el carrito (con autenticación)
     */
    @PostMapping("/api/ventas/procesar")
    @ResponseBody
    public ResponseEntity<?> procesarVenta(@RequestBody VentaRequest request) {
        try {
            // Validar monto mínimo de 30 soles
            BigDecimal montoMinimo = new BigDecimal("30.00");
            BigDecimal subtotalCalculado = BigDecimal.ZERO;
            
            // Calcular subtotal antes de procesar
            for (CarritoItem item : request.getCarrito()) {
                subtotalCalculado = subtotalCalculado.add(
                    item.getPrecio().multiply(BigDecimal.valueOf(item.getCantidad()))
                );
            }
            
            if (subtotalCalculado.compareTo(montoMinimo) < 0) {
                return ResponseEntity.badRequest()
                    .body(new VentaResponse(false, "El monto mínimo para realizar un pedido es de S/ 30.00. Por favor, agrega más productos a tu carrito.", null));
            }
            
            Venta venta = new Venta();
            venta.setClienteNombre(request.getClienteNombre());
            venta.setClienteTelefono(request.getClienteTelefono());
            venta.setClienteEmail(request.getClienteEmail());
            venta.setDireccionEntrega(request.getDireccionEntrega());
            venta.setMetodoPago(request.getMetodoPago());
            venta.setObservaciones(request.getObservaciones());
            venta.setCostoEnvio(request.getCostoEnvio());

            // Procesar detalles del carrito
            BigDecimal subtotal = BigDecimal.ZERO;
            // Asegurar que la lista está inicializada
            if (venta.getDetalles() == null) {
                venta.setDetalles(new ArrayList<>());
            }

            for (CarritoItem item : request.getCarrito()) {
                Optional<Producto> productoOpt = productoService.obtenerProductoPorId(item.getId());
                if (productoOpt.isPresent()) {
                    Producto producto = productoOpt.get();
                    VentaDetalle detalle = new VentaDetalle(
                            venta,
                            producto,
                            item.getCantidad(),
                            item.getPrecio(),
                            item.getOpcion(),
                            item.getTipo());

                    venta.getDetalles().add(detalle);
                    subtotal = subtotal.add(detalle.getSubtotal());
                } else {
                    return ResponseEntity.badRequest()
                            .body(new VentaResponse(false, "Producto con ID " + item.getId() + " no encontrado", null));
                }
            }

            venta.setSubtotal(subtotal);
            venta.setTotal(subtotal.add(venta.getCostoEnvio()));

            Venta ventaGuardada = ventaService.procesarVenta(venta);

            // Generar número de venta incremental tipo "V1", "V2", ...
            String numeroVentaSimple = "V" + ventaGuardada.getId(); // id autoincremental

            return ResponseEntity.ok().body(new VentaResponse(true, "Venta procesada exitosamente", numeroVentaSimple));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new VentaResponse(false, e.getMessage(), null));
        }
    }

    /**
     * Endpoint para cambiar el estado de una venta
     */
    @PutMapping("/api/ventas/{id}/estado")
    @ResponseBody
    public ResponseEntity<?> cambiarEstadoVenta(@PathVariable Long id, @RequestBody Map<String, String> request) {
        try {
            String nuevoEstado = request.get("estado");
            
            if (nuevoEstado == null || nuevoEstado.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("success", false, "message", "El estado es requerido"));
            }
            
            System.out.println("=== CAMBIANDO ESTADO DE VENTA ===");
            System.out.println("ID Venta: " + id);
            System.out.println("Nuevo Estado: " + nuevoEstado);
            
            Optional<Venta> ventaOpt = ventaService.buscarPorId(id);
            
            if (ventaOpt.isPresent()) {
                Venta venta = ventaOpt.get();
                String estadoAnterior = venta.getEstado();
                venta.setEstado(nuevoEstado);
                
                Venta ventaActualizada = ventaService.procesarVenta(venta);
                
                System.out.println("✓ Estado cambiado: " + estadoAnterior + " → " + nuevoEstado);
                
                return ResponseEntity.ok(Map.of(
                        "success", true,
                        "message", "Estado actualizado correctamente",
                        "data", ventaActualizada));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("success", false, "message", "Venta no encontrada"));
            }
            
        } catch (Exception e) {
            System.err.println("✗ Error al cambiar estado: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Error al cambiar estado: " + e.getMessage()));
        }
    }

    /**
     * Endpoint para actualizar los detalles de una venta
     */
    @PutMapping("/api/ventas/{id}/actualizar")
    @ResponseBody
    public ResponseEntity<?> actualizarVenta(@PathVariable Long id, @RequestBody VentaUpdateRequest request) {
        try {
            System.out.println("=== ACTUALIZANDO VENTA ===");
            System.out.println("ID Venta: " + id);
            
            Optional<Venta> ventaOpt = ventaService.buscarPorId(id);
            
            if (ventaOpt.isPresent()) {
                Venta venta = ventaOpt.get();
                
                // Actualizar datos del cliente
                if (request.getClienteNombre() != null) {
                    venta.setClienteNombre(request.getClienteNombre());
                }
                if (request.getClienteTelefono() != null) {
                    venta.setClienteTelefono(request.getClienteTelefono());
                }
                if (request.getClienteEmail() != null) {
                    venta.setClienteEmail(request.getClienteEmail());
                }
                if (request.getDireccionEntrega() != null) {
                    venta.setDireccionEntrega(request.getDireccionEntrega());
                }
                
                // Actualizar método de pago
                if (request.getMetodoPago() != null) {
                    venta.setMetodoPago(request.getMetodoPago());
                }
                
                // Actualizar observaciones
                if (request.getObservaciones() != null) {
                    venta.setObservaciones(request.getObservaciones());
                }
                
                // Actualizar costo de envío
                if (request.getCostoEnvio() != null) {
                    venta.setCostoEnvio(request.getCostoEnvio());
                    venta.setTotal(venta.getSubtotal().add(request.getCostoEnvio()));
                }
                
                Venta ventaActualizada = ventaService.procesarVenta(venta);
                
                System.out.println("✓ Venta actualizada correctamente");
                
                return ResponseEntity.ok(Map.of(
                        "success", true,
                        "message", "Venta actualizada correctamente",
                        "data", ventaActualizada));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("success", false, "message", "Venta no encontrada"));
            }
            
        } catch (Exception e) {
            System.err.println("✗ Error al actualizar venta: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Error al actualizar venta: " + e.getMessage()));
        }
    }

    /**
     * Endpoint para subir comprobante de pago
     */
    @PostMapping("/api/ventas/{id}/subir-comprobante")
    @ResponseBody
    public ResponseEntity<?> subirComprobante(@PathVariable Long id, @RequestParam("comprobante") MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("success", false, "message", "No se ha seleccionado ningún archivo"));
            }

            // Validar tipo de archivo
            String contentType = file.getContentType();
            if (contentType == null || (!contentType.startsWith("image/"))) {
                return ResponseEntity.badRequest()
                        .body(Map.of("success", false, "message", "Solo se permiten imágenes"));
            }

            Optional<Venta> ventaOpt = ventaService.buscarPorId(id);
            if (!ventaOpt.isPresent()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("success", false, "message", "Venta no encontrada"));
            }

            Venta venta = ventaOpt.get();

            // Eliminar comprobante anterior si existe
            if (venta.getComprobantePago() != null && !venta.getComprobantePago().isEmpty()) {
                eliminarComprobante(venta.getComprobantePago());
            }

            // Guardar el nuevo comprobante
            String nombreComprobante = guardarComprobante(file);
            
            // Actualizar venta
            venta.setComprobantePago(nombreComprobante);
            Venta ventaActualizada = ventaService.procesarVenta(venta);

            System.out.println("✅ Comprobante subido: " + nombreComprobante);

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Comprobante subido correctamente",
                    "fileName", nombreComprobante,
                    "data", ventaActualizada));

        } catch (IOException e) {
            System.err.println("❌ Error al subir archivo: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Error al subir el archivo: " + e.getMessage()));
        } catch (Exception e) {
            System.err.println("❌ Error inesperado: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Error inesperado: " + e.getMessage()));
        }
    }

    /**
     * Guarda el archivo de comprobante en el servidor.
     */
    private String guardarComprobante(MultipartFile file) throws IOException {
        // Obtener la extensión del archivo
        String extension = "";
        String originalFilename = file.getOriginalFilename();
        if (originalFilename != null && originalFilename.lastIndexOf(".") > 0) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }

        // Generar nombre único
        String nombreUnico = UUID.randomUUID().toString() + extension;

        // Construir la ruta completa
        Path rutaCompleta = Paths.get(comprobanteDir, nombreUnico);

        // Crear el directorio si no existe
        Files.createDirectories(rutaCompleta.getParent());

        // Escribir el archivo en el disco
        Files.write(rutaCompleta, file.getBytes());
        
        System.out.println("📁 Comprobante guardado en: " + rutaCompleta.toString());
        
        return nombreUnico;
    }

    /**
     * Elimina un archivo de comprobante del sistema de archivos.
     */
    private void eliminarComprobante(String nombreComprobante) {
        if (nombreComprobante == null || nombreComprobante.isEmpty()) {
            return;
        }
        try {
            Path rutaComprobante = Paths.get(comprobanteDir, nombreComprobante);
            Files.deleteIfExists(rutaComprobante);
            System.out.println("🗑️ Comprobante eliminado: " + nombreComprobante);
        } catch (IOException e) {
            System.err.println("⚠️ Error al eliminar el comprobante: " + nombreComprobante + " - " + e.getMessage());
        }
    }

    /**
     * Endpoint para consultar datos de RENIEC por DNI
     */
    @GetMapping("/api/reniec/consultar-dni")
    @ResponseBody
    public ResponseEntity<?> consultarDni(@RequestParam String dni) {
        try {
            if (dni == null || dni.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("success", false, "message", "El DNI es requerido"));
            }

            Map<String, String> datos = reniecService.buscarPorDni(dni);

            if (datos != null && !datos.isEmpty()) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("data", datos);
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.ok(Map.of(
                        "success", false,
                        "message", "No se encontraron datos para el DNI proporcionado"));
            }

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Error al consultar RENIEC: " + e.getMessage()));
        }
    }

    public static class VentaRequest {
        private String clienteNombre;
        private String clienteTelefono;
        private String clienteEmail;
        private String direccionEntrega;
        private String metodoPago;
        private String observaciones;
        private BigDecimal costoEnvio;
        private List<CarritoItem> carrito;

        // Getters y Setters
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

        public BigDecimal getCostoEnvio() {
            return costoEnvio;
        }

        public void setCostoEnvio(BigDecimal costoEnvio) {
            this.costoEnvio = costoEnvio;
        }

        public List<CarritoItem> getCarrito() {
            return carrito;
        }

        public void setCarrito(List<CarritoItem> carrito) {
            this.carrito = carrito;
        }
    }

    public static class CarritoItem {
        private Long id;
        private int cantidad;
        private BigDecimal precio;
        private String opcion;
        private String tipo;

        // Getters y Setters
        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public int getCantidad() {
            return cantidad;
        }

        public void setCantidad(int cantidad) {
            this.cantidad = cantidad;
        }

        public BigDecimal getPrecio() {
            return precio;
        }

        public void setPrecio(BigDecimal precio) {
            this.precio = precio;
        }

        public String getOpcion() {
            return opcion;
        }

        public void setOpcion(String opcion) {
            this.opcion = opcion;
        }

        public String getTipo() {
            return tipo;
        }

        public void setTipo(String tipo) {
            this.tipo = tipo;
        }
    }

    public static class VentaResponse {
        private boolean success;
        private String message;
        private String numeroVenta;

        public VentaResponse() {
        }

        public VentaResponse(boolean success, String message, String numeroVenta) {
            this.success = success;
            this.message = message;
            this.numeroVenta = numeroVenta;
        }

        public boolean isSuccess() {
            return success;
        }

        public void setSuccess(boolean success) {
            this.success = success;
        }

        public String getMessage() {
            return message;
        }

        public void setMessage(String message) {
            this.message = message;
        }

        public String getNumeroVenta() {
            return numeroVenta;
        }

        public void setNumeroVenta(String numeroVenta) {
            this.numeroVenta = numeroVenta;
        }
    }

    public static class VentaUpdateRequest {
        private String clienteNombre;
        private String clienteTelefono;
        private String clienteEmail;
        private String direccionEntrega;
        private String metodoPago;
        private String observaciones;
        private BigDecimal costoEnvio;

        // Getters y Setters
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

        public BigDecimal getCostoEnvio() {
            return costoEnvio;
        }

        public void setCostoEnvio(BigDecimal costoEnvio) {
            this.costoEnvio = costoEnvio;
        }
    }
}
