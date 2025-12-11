package com.example.acceso.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Controlador para las páginas públicas relacionadas con el carrito de compras.
 * Estas rutas están excluidas del interceptor de sesión.
 */
@Controller
public class CarritoController {

    /**
     * Muestra la página del carrito de compras.
     * El carrito se maneja completamente en el frontend usando localStorage.
     *
     * @return El nombre de la vista "carrito".
     */
    @GetMapping("/carrito")
    public String mostrarCarrito() {
        return "carrito";
    }
}
