package com.example.acceso.config;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Configuración del sitio administrable desde la Gestión Slider.
 */
public class SiteConfig {
    private String logoPath = "/images/shop/Candylogosinfondo.png"; // por defecto
    private List<String> banners = new ArrayList<>();
    private Map<String, String> social = new HashMap<>(); // facebook, whatsapp, instagram
    private Map<String, String> categoryOverrides = new HashMap<>(); // nombreCategoria -> rutaImagen
    private boolean modoNavideno = false; // Modo navideño activo/inactivo
    private String logoNavideno = ""; // Logo navideño (opcional)

    public String getLogoPath() { return logoPath; }
    public void setLogoPath(String logoPath) { this.logoPath = logoPath; }

    public List<String> getBanners() { return banners; }
    public void setBanners(List<String> banners) { this.banners = banners; }

    public Map<String, String> getSocial() { return social; }
    public void setSocial(Map<String, String> social) { this.social = social; }

    public Map<String, String> getCategoryOverrides() { return categoryOverrides; }
    public void setCategoryOverrides(Map<String, String> categoryOverrides) { this.categoryOverrides = categoryOverrides; }

    public boolean isModoNavideno() { return modoNavideno; }
    public void setModoNavideno(boolean modoNavideno) { this.modoNavideno = modoNavideno; }

    public String getLogoNavideno() { return logoNavideno; }
    public void setLogoNavideno(String logoNavideno) { this.logoNavideno = logoNavideno; }
}


