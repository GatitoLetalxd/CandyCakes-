package com.example.acceso.controller;

import com.example.acceso.model.Categoria;
import com.example.acceso.model.Producto;
import com.example.acceso.service.CategoriaService;
import com.example.acceso.service.ProductoService;
import com.example.acceso.service.ValidationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Controller
@RequestMapping("/productos")
public class ProductoController {

    private final ProductoService productoService;
    private final CategoriaService categoriaService;

    public ProductoController(ProductoService productoService, CategoriaService categoriaService) {
        this.productoService = productoService;
        this.categoriaService = categoriaService;
    }

    @GetMapping("/listar")
    public String mostrarPaginaProductos() {
        return "productos";
    }

    @GetMapping("/api/listar")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> listarProductosApi(
            @RequestParam(value = "draw", defaultValue = "1") int draw,
            @RequestParam(value = "start", defaultValue = "0") int start,
            @RequestParam(value = "length", defaultValue = "50") int length,
            @RequestParam(value = "search[value]", required = false) String searchTerm) {

        try {
            int page = start / length;
            Pageable pageable = PageRequest.of(page, length);
            Page<Producto> productosPage = productoService.listarProductos(searchTerm, pageable);

            Map<String, Object> response = new HashMap<>();
            response.put("draw", draw);
            response.put("recordsTotal", productosPage.getTotalElements());
            response.put("recordsFiltered", productosPage.getTotalElements());
            response.put("data", productosPage.getContent());

            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            e.printStackTrace();
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("draw", draw);
            errorResponse.put("recordsTotal", 0);
            errorResponse.put("recordsFiltered", 0);
            errorResponse.put("data", new java.util.ArrayList<>());
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @GetMapping("/api/public/productos")
    @ResponseBody
    public List<Producto> getProductosFiltrados(
            @RequestParam(required = false) String categoria,
            @RequestParam(required = false) String orden,
            @PageableDefault(size = 50) Pageable pageable) {
        Page<Producto> productosPage = productoService.getCatalogoProductos(categoria, orden, pageable);
        return productosPage.getContent();
    }

    @GetMapping("/api/categorias")
    @ResponseBody
    public ResponseEntity<List<Categoria>> listarCategoriasActivasApi() {
        List<Categoria> categorias = categoriaService.listarCategorias();
        return ResponseEntity.ok(categorias);
    }

    @GetMapping("/api/debug")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> debugProductos() {
        Map<String, Object> response = new HashMap<>();
        try {
            long totalProductos = productoService.contarProductos();
            Pageable pageable = PageRequest.of(0, 100);
            Page<Producto> productos = productoService.listarProductos(null, pageable);
            
            response.put("success", true);
            response.put("totalProductos", totalProductos);
            response.put("productosEncontrados", productos.getContent().size());
            response.put("productos", productos.getContent().stream().map(p -> {
                Map<String, Object> prod = new HashMap<>();
                prod.put("id", p.getId());
                prod.put("nombre", p.getNombre());
                prod.put("estado", p.getEstado());
                prod.put("categoria", p.getCategoria() != null ? p.getCategoria().getNombre() : "Sin categoría");
                return prod;
            }).collect(java.util.stream.Collectors.toList()));
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/api/debug/catalogo")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> debugCatalogo(
            @RequestParam(required = false) String categoria) {
        Map<String, Object> response = new HashMap<>();
        try {
            Pageable pageable = PageRequest.of(0, 100);
            Page<Producto> productos = productoService.getCatalogoProductos(categoria, null, pageable);
            
            response.put("success", true);
            response.put("categoriaFiltro", categoria);
            response.put("totalProductos", productos.getTotalElements());
            response.put("productosEncontrados", productos.getContent().size());
            response.put("productos", productos.getContent().stream().map(p -> {
                Map<String, Object> prod = new HashMap<>();
                prod.put("id", p.getId());
                prod.put("nombre", p.getNombre());
                prod.put("estado", p.getEstado());
                prod.put("categoria", p.getCategoria() != null ? p.getCategoria().getNombre() : "Sin categoría");
                return prod;
            }).collect(java.util.stream.Collectors.toList()));
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/api/{id}")
    @ResponseBody
    public ResponseEntity<Producto> obtenerProducto(@PathVariable Long id) {
        return productoService.obtenerProductoPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/api/guardar")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> guardarProducto(
            @RequestParam("nombre") String nombre,
            @RequestParam(value = "descripcion", required = false) String descripcion,
            @RequestParam("precio") BigDecimal precio,
            @RequestParam("stock") Integer stock,
            @RequestParam("stockMinimo") Integer stockMinimo,
            @RequestParam("idCategoria") Long idCategoria,
            @RequestParam(value = "foto", required = false) MultipartFile foto) {

        System.out.println("🚀 CONTROLADOR: Recibiendo petición de guardar producto");
        System.out.println("📝 Datos recibidos - Nombre: " + nombre + ", Precio: " + precio + ", Stock: " + stock + ", Categoría: " + idCategoria);
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            Categoria categoria = categoriaService.obtenerCategoriaPorId(idCategoria)
                    .orElseThrow(() -> {
                        Map<String, String> errors = new HashMap<>();
                        errors.put("categoria", "La categoría seleccionada no es válida.");
                        return new ValidationException(errors);
                    });

            System.out.println("✅ Categoría encontrada: " + categoria.getNombre());

            Producto productoData = new Producto();
            productoData.setNombre(nombre);
            productoData.setDescripcion(descripcion);
            productoData.setPrecio(precio);
            productoData.setStock(stock);
            productoData.setStockMinimo(stockMinimo);
            productoData.setCategoria(categoria);

            System.out.println("📦 ProductoData creado, llamando al servicio...");
            Producto productoGuardado = productoService.guardarProducto(productoData, foto);
            System.out.println("✅ Servicio completado, producto guardado con ID: " + productoGuardado.getId());

            response.put("success", true);
            response.put("message", "Producto creado correctamente");
            response.put("data", productoGuardado);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (IOException e) {
            System.err.println("Error de I/O al guardar la foto: " + e.getMessage());
            response.put("success", false);
            response.put("message", "Error al guardar la imagen del producto");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        } catch (ValidationException e) {
            response.put("success", false);
            response.put("message", "Error de validación: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error al crear el producto");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PutMapping("/api/{id}")
@ResponseBody
public ResponseEntity<Map<String, Object>> actualizarProducto(
        @PathVariable Long id,
        @RequestParam("nombre") String nombre,
        @RequestParam(value = "descripcion", required = false) String descripcion,
        @RequestParam("precio") BigDecimal precio,
        @RequestParam("stock") Integer stock,
        @RequestParam("stockMinimo") Integer stockMinimo,
        @RequestParam("idCategoria") Long idCategoria,
        @RequestParam(value = "foto", required = false) MultipartFile foto) {

    Map<String, Object> response = new HashMap<>();
    
    try {
        // 1. PRIMERO obtener el producto existente
        Producto productoData = productoService.obtenerProductoPorId(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));
        
        // 2. Obtener la categoría
        Categoria categoria = categoriaService.obtenerCategoriaPorId(idCategoria)
                .orElseThrow(() -> {
                    Map<String, String> errors = new HashMap<>();
                    errors.put("categoria", "La categoría seleccionada no es válida.");
                    return new ValidationException(errors);
                });

        // 3. Actualizar solo los campos que cambiaron
        productoData.setNombre(nombre);
        productoData.setDescripcion(descripcion);
        productoData.setPrecio(precio);
        productoData.setStock(stock);
        productoData.setStockMinimo(stockMinimo);
        productoData.setCategoria(categoria);
        // La foto NO se toca aquí, el servicio se encarga de eso

        // 4. Guardar (el servicio maneja la foto)
        Producto productoActualizado = productoService.guardarProducto(productoData, foto);

        response.put("success", true);
        response.put("message", "Producto actualizado correctamente");
        response.put("data", productoActualizado);
        return ResponseEntity.ok(response);

    } catch (IOException e) {
        System.err.println("Error de I/O al guardar la foto: " + e.getMessage());
        response.put("success", false);
        response.put("message", "Error al guardar la imagen del producto");
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    } catch (ValidationException e) {
        response.put("success", false);
        response.put("message", "Error de validación: " + e.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    } catch (Exception e) {
        e.printStackTrace();
        response.put("success", false);
        response.put("message", "Error al actualizar el producto: " + e.getMessage());
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }
}
    @DeleteMapping("/api/{id}")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> eliminarProducto(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            productoService.eliminarProducto(id);
            response.put("success", true);
            response.put("message", "Producto eliminado correctamente");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error al eliminar el producto");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PutMapping("/api/{id}/cambiar-estado")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> cambiarEstadoProducto(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            Optional<Producto> producto = productoService.cambiarEstadoProducto(id);
            
            if (producto.isPresent()) {
                response.put("success", true);
                response.put("message", "Estado actualizado correctamente");
                response.put("data", producto.get());
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Producto no encontrado");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error al cambiar el estado");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}