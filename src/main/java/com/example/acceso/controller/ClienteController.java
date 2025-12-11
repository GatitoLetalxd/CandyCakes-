package com.example.acceso.controller;

import com.example.acceso.model.Cliente;
import com.example.acceso.service.ClienteService;
import com.example.acceso.service.ValidationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Controller
@RequestMapping("/clientes")
public class ClienteController {

    private final ClienteService clienteService;

    public ClienteController(ClienteService clienteService) {
        this.clienteService = clienteService;
    }

    @GetMapping("/listar")
    public String mostrarPaginaClientes(Model model) {
        model.addAttribute("formCliente", new Cliente());
        return "clientes";
    }

    @GetMapping("/api/listar")
    @ResponseBody
    public ResponseEntity<List<Cliente>> listarClientesApi() {
        List<Cliente> clientes = clienteService.listarClientes();
        return ResponseEntity.ok(clientes);
    }

    @GetMapping("/api/buscar")
    @ResponseBody
    public ResponseEntity<List<Cliente>> buscarClientesApi(@RequestParam(required = false) String q) {
        List<Cliente> clientes = clienteService.buscarClientes(q);
        return ResponseEntity.ok(clientes);
    }

    @GetMapping("/api/reniec/consultar")
    @ResponseBody
    public ResponseEntity<?> consultarReniecApi(@RequestParam String dni) {
        try {
            if (dni == null || dni.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of(
                        "success", false,
                        "message", "El DNI es requerido"));
            }

            Map<String, String> datos = clienteService.consultarReniec(dni);
            if (datos != null && !datos.isEmpty()) {
                return ResponseEntity.ok(Map.of(
                        "success", true,
                        "data", datos));
            }
            return ResponseEntity.ok(Map.of(
                    "success", false,
                    "message", "No se encontraron datos para el DNI proporcionado"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", e.getMessage()));
        }
    }

    @PostMapping("/api/guardar")
    @ResponseBody
    public ResponseEntity<?> guardarCliente(@RequestBody Cliente cliente) {
        try {
            System.out.println("Intentando guardar cliente: " + cliente);
            Cliente clienteGuardado = clienteService.guardarCliente(cliente);
            System.out.println("Cliente guardado exitosamente: " + clienteGuardado.getId());
            return ResponseEntity.ok(clienteGuardado);
        } catch (ValidationException e) {
            System.err.println("Error de validación: " + e.getErrors());
            return ResponseEntity.badRequest().body(e.getErrors());
        } catch (Exception e) {
            System.err.println("Error al guardar cliente: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Error al guardar el cliente: " + e.getMessage()));
        }
    }

    @GetMapping("/api/obtener/{id}")
    @ResponseBody
    public ResponseEntity<Cliente> obtenerClientePorId(@PathVariable Long id) {
        return clienteService.obtenerClientePorId(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    @DeleteMapping("/api/eliminar/{id}")
    @ResponseBody
    public ResponseEntity<Void> eliminarCliente(@PathVariable Long id) {
        clienteService.eliminarCliente(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/api/cambiar-estado/{id}")
    @ResponseBody
    public ResponseEntity<Void> cambiarEstadoCliente(@PathVariable Long id) {
        return clienteService.cambiarEstadoCliente(id)
                .<ResponseEntity<Void>>map(cliente -> ResponseEntity.ok().build())
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }
}

