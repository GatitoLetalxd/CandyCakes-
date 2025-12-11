package com.example.acceso.controller;

import com.example.acceso.model.Categoria;
import com.example.acceso.service.CategoriaService;
import com.example.acceso.service.ValidationException;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Controller
@RequestMapping("/categorias")
public class CategoriaController {

    private final CategoriaService categoriaService;

    public CategoriaController(CategoriaService categoriaService) {
        this.categoriaService = categoriaService;
    }

    @GetMapping("/listar")
    public String mostrarPaginaCategorias(Model model) {
        model.addAttribute("formCategoria", new Categoria());
        return "categorias"; // Nombre del archivo HTML
    }

    @GetMapping("/api/listar")
    @ResponseBody
    public ResponseEntity<List<Categoria>> listarCategoriasApi() {
        List<Categoria> categorias = categoriaService.listarCategorias();
        return ResponseEntity.ok(categorias);
    }

    @PostMapping("/api/guardar")
    @ResponseBody
    public ResponseEntity<Categoria> guardarCategoria(@RequestBody Categoria categoria) throws ValidationException {
        Categoria categoriaGuardada = categoriaService.guardarCategoria(categoria);
        return ResponseEntity.ok(categoriaGuardada);
    }

    @DeleteMapping("/api/eliminar/{id}")
    @ResponseBody
    public ResponseEntity<Void> eliminarCategoria(@PathVariable Long id) {
        categoriaService.eliminarCategoria(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/api/cambiar-estado/{id}")
    @ResponseBody
    public ResponseEntity<Void> cambiarEstadoCategoria(@PathVariable Long id) {
        return categoriaService.cambiarEstadoCategoria(id)
                .<ResponseEntity<Void>>map(categoria -> ResponseEntity.ok().build())
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }
}