package com.example.acceso.controller;

import com.example.acceso.model.Perfil;
import com.example.acceso.model.Opcion;
import com.example.acceso.service.PerfilService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

@Controller
@RequestMapping("/perfiles")
public class PerfilController {

    private final PerfilService perfilService;

    public PerfilController(PerfilService perfilService) {
        this.perfilService = perfilService;
    }

    @GetMapping("/listar")
    public String mostrarPaginaPerfiles() {
        return "perfiles"; // Devuelve el nombre de la vista (perfiles.html)
    }

    @GetMapping("/api/listar")
    @ResponseBody
    public ResponseEntity<java.util.List<Perfil>> listarPerfilesApi() {
        java.util.List<Perfil> perfiles = perfilService.listarTodosLosPerfiles();
        return ResponseEntity.ok(perfiles);
    }

    @GetMapping("/api/{id}")
    @ResponseBody
    public ResponseEntity<Perfil> obtenerPerfil(@PathVariable Long id) {
        return perfilService.obtenerPerfilPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/api/guardar")
    @ResponseBody
    public ResponseEntity<Perfil> guardarPerfil(@RequestBody Perfil perfil) {
        Perfil perfilGuardado = perfilService.guardarPerfil(perfil);
        return ResponseEntity.ok(perfilGuardado);
    }

    @PostMapping("/api/cambiar-estado/{id}")
    @ResponseBody
    public ResponseEntity<Void> cambiarEstadoPerfil(@PathVariable Long id) {
        return perfilService.cambiarEstadoPerfil(id)
                .<ResponseEntity<Void>>map(perfil -> ResponseEntity.ok().build())
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    @GetMapping("/api/opciones")
    @ResponseBody
    public ResponseEntity<java.util.List<Opcion>> listarOpcionesApi() {
        return ResponseEntity.ok(perfilService.listarTodasLasOpciones());
    }

    @DeleteMapping("/api/eliminar/{id}")
    @ResponseBody
    public ResponseEntity<Void> eliminarPerfil(@PathVariable Long id) {
        perfilService.eliminarPerfil(id);
        return ResponseEntity.ok().build();
    }
}