package com.example.acceso.controller;

import com.example.acceso.model.Categoria;
import com.example.acceso.service.CategoriaService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

/**
 * Controlador para las páginas públicas del sitio web, como el catálogo.
 * Estas rutas están excluidas del interceptor de sesión.
 */
@Controller
public class CatalogoController {

    private final CategoriaService categoriaService;

    public CatalogoController(CategoriaService categoriaService) {
        this.categoriaService = categoriaService;
    }

    /**
     * Muestra la página del catálogo de productos.
     * Carga las categorías activas para mostrarlas en los filtros.
     *
     * @param model El modelo para pasar datos a la vista.
     * @return El nombre de la vista "catalogo".
     */
    @GetMapping("/catalogo")
    public String mostrarCatalogo(Model model) {
        // Obtenemos solo las categorías activas para mostrarlas en los filtros.
        List<Categoria> categoriasActivas = categoriaService.listarCategorias();
        model.addAttribute("categorias", categoriasActivas);
        return "catalogo";
    }
}