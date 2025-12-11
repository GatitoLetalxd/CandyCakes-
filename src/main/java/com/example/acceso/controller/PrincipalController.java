package com.example.acceso.controller;

import com.example.acceso.config.SiteConfigService;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PrincipalController {
    private final SiteConfigService siteConfigService;

    public PrincipalController(SiteConfigService siteConfigService) {
        this.siteConfigService = siteConfigService;
    }

    @GetMapping("/") // La URL raíz - redirige a navidad si está activo, sino a principal
    public String mostrarPrincipal() {
        if (siteConfigService.get().isModoNavideno()) {
            return "navidad";
        }
        return "principal";
    }

    @GetMapping("/principal") // Ruta directa a principal (sin animación)
    public String mostrarPrincipalDirecto() {
        return "principal";
    }
}



