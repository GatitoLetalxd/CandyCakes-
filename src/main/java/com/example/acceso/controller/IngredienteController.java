package com.example.acceso.controller;

import com.example.acceso.model.Ingrediente;
import com.example.acceso.service.IngredienteService;
import com.example.acceso.service.ValidationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Controller
@RequestMapping("/inventario")
public class IngredienteController {

    private final IngredienteService ingredienteService;

    public IngredienteController(IngredienteService ingredienteService) {
        this.ingredienteService = ingredienteService;
    }

    @GetMapping("/listar")
    public String mostrarPaginaInventario() {
        return "inventario";
    }

    @GetMapping("/api/listar")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> listarIngredientesApi(
            @RequestParam(value = "draw", defaultValue = "1") int draw,
            @RequestParam(value = "start", defaultValue = "0") int start,
            @RequestParam(value = "length", defaultValue = "50") int length,
            @RequestParam(value = "search[value]", required = false) String searchTerm) {

        try {
            int page = start / length;
            Pageable pageable = PageRequest.of(page, length);
            Page<Ingrediente> ingredientesPage = ingredienteService.listarIngredientes(searchTerm, pageable);

            Map<String, Object> response = new HashMap<>();
            response.put("draw", draw);
            response.put("recordsTotal", ingredientesPage.getTotalElements());
            response.put("recordsFiltered", ingredientesPage.getTotalElements());
            response.put("data", ingredientesPage.getContent());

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

    @GetMapping("/api/{id}")
    @ResponseBody
    public ResponseEntity<Ingrediente> obtenerIngrediente(@PathVariable Long id) {
        return ingredienteService.obtenerIngredientePorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/api/guardar")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> guardarIngrediente(
            @RequestParam("nombre") String nombre,
            @RequestParam(value = "descripcion", required = false) String descripcion,
            @RequestParam("cantidadActual") BigDecimal cantidadActual,
            @RequestParam("stockMinimo") BigDecimal stockMinimo,
            @RequestParam("unidad") String unidad,
            @RequestParam(value = "costoUnitario", required = false) BigDecimal costoUnitario,
            @RequestParam(value = "proveedor", required = false) String proveedor) {

        System.out.println("🚀 CONTROLADOR: Recibiendo petición de guardar ingrediente");
        System.out.println("📝 Datos recibidos - Nombre: " + nombre + ", Cantidad: " + cantidadActual + ", Stock Mínimo: " + stockMinimo + ", Unidad: " + unidad);

        Map<String, Object> response = new HashMap<>();

        try {
            Ingrediente ingrediente = new Ingrediente();
            ingrediente.setNombre(nombre);
            ingrediente.setDescripcion(descripcion);
            ingrediente.setCantidadActual(cantidadActual);
            ingrediente.setStockMinimo(stockMinimo);
            ingrediente.setUnidad(unidad);
            ingrediente.setCostoUnitario(costoUnitario);
            ingrediente.setProveedor(proveedor);

            System.out.println("📦 Ingrediente creado, llamando al servicio...");
            Ingrediente ingredienteGuardado = ingredienteService.guardarIngrediente(ingrediente);
            System.out.println("✅ Servicio completado, ingrediente guardado con ID: " + ingredienteGuardado.getId());

            response.put("success", true);
            response.put("message", "Ingrediente creado correctamente");
            response.put("data", ingredienteGuardado);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (ValidationException e) {
            response.put("success", false);
            response.put("message", "Error de validación");
            response.put("errors", e.getErrors());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        } catch (Exception e) {
            e.printStackTrace();
            response.put("success", false);
            response.put("message", "Error al crear el ingrediente: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PutMapping("/api/{id}")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> actualizarIngrediente(
            @PathVariable Long id,
            @RequestParam("nombre") String nombre,
            @RequestParam(value = "descripcion", required = false) String descripcion,
            @RequestParam("cantidadActual") BigDecimal cantidadActual,
            @RequestParam("stockMinimo") BigDecimal stockMinimo,
            @RequestParam("unidad") String unidad,
            @RequestParam(value = "costoUnitario", required = false) BigDecimal costoUnitario,
            @RequestParam(value = "proveedor", required = false) String proveedor) {

        Map<String, Object> response = new HashMap<>();

        try {
            Ingrediente ingrediente = ingredienteService.obtenerIngredientePorId(id)
                    .orElseThrow(() -> new RuntimeException("Ingrediente no encontrado"));

            ingrediente.setNombre(nombre);
            ingrediente.setDescripcion(descripcion);
            ingrediente.setCantidadActual(cantidadActual);
            ingrediente.setStockMinimo(stockMinimo);
            ingrediente.setUnidad(unidad);
            ingrediente.setCostoUnitario(costoUnitario);
            ingrediente.setProveedor(proveedor);

            Ingrediente ingredienteActualizado = ingredienteService.guardarIngrediente(ingrediente);

            response.put("success", true);
            response.put("message", "Ingrediente actualizado correctamente");
            response.put("data", ingredienteActualizado);
            return ResponseEntity.ok(response);

        } catch (ValidationException e) {
            response.put("success", false);
            response.put("message", "Error de validación");
            response.put("errors", e.getErrors());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        } catch (Exception e) {
            e.printStackTrace();
            response.put("success", false);
            response.put("message", "Error al actualizar el ingrediente: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @DeleteMapping("/api/{id}")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> eliminarIngrediente(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();

        try {
            ingredienteService.eliminarIngrediente(id);
            response.put("success", true);
            response.put("message", "Ingrediente eliminado correctamente");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error al eliminar el ingrediente");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PutMapping("/api/{id}/cambiar-estado")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> cambiarEstadoIngrediente(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();

        try {
            Optional<Ingrediente> ingrediente = ingredienteService.cambiarEstadoIngrediente(id);

            if (ingrediente.isPresent()) {
                response.put("success", true);
                response.put("message", "Estado actualizado correctamente");
                response.put("data", ingrediente.get());
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Ingrediente no encontrado");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error al cambiar el estado");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/api/bajo-stock")
    @ResponseBody
    public ResponseEntity<List<Ingrediente>> obtenerIngredientesBajoStock() {
        List<Ingrediente> bajoStock = ingredienteService.obtenerIngredientesBajoStock();
        return ResponseEntity.ok(bajoStock);
    }

    @PutMapping("/api/{id}/actualizar-cantidad")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> actualizarCantidad(
            @PathVariable Long id,
            @RequestParam("cantidad") BigDecimal cantidad) {

        Map<String, Object> response = new HashMap<>();

        try {
            Ingrediente ingrediente = ingredienteService.actualizarCantidad(id, cantidad);
            response.put("success", true);
            response.put("message", "Cantidad actualizada correctamente");
            response.put("data", ingrediente);
            return ResponseEntity.ok(response);
        } catch (ValidationException e) {
            response.put("success", false);
            response.put("message", "Error de validación");
            response.put("errors", e.getErrors());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error al actualizar la cantidad: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PutMapping("/api/{id}/ajustar-stock")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> ajustarStock(
            @PathVariable Long id,
            @RequestParam("cantidad") BigDecimal cantidad,
            @RequestParam("motivo") String motivo) {

        Map<String, Object> response = new HashMap<>();

        try {
            Ingrediente ingrediente = ingredienteService.ajustarStock(id, cantidad, motivo);
            response.put("success", true);
            response.put("message", "Stock ajustado correctamente");
            response.put("data", ingrediente);
            return ResponseEntity.ok(response);
        } catch (ValidationException e) {
            response.put("success", false);
            response.put("message", "Error de validación");
            response.put("errors", e.getErrors());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error al ajustar el stock: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/api/estadisticas")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> obtenerEstadisticas() {
        try {
            Map<String, Object> estadisticas = ingredienteService.obtenerEstadisticasInventario();
            return ResponseEntity.ok(estadisticas);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Error al obtener estadísticas: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }
}
