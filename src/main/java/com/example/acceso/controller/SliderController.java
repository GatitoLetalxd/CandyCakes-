package com.example.acceso.controller;

import com.example.acceso.config.SiteConfig;
import com.example.acceso.config.SiteConfigService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Controller
@RequestMapping("/admin/slider")
public class SliderController {
    private final SiteConfigService siteConfigService;
    // Directorios externos para que no dependan del classpath y se sirvan por WebConfig
    private final Path siteImages = Paths.get("site-images");
    private final Path categoryOverrides = Paths.get("category-overrides");

    public SliderController(SiteConfigService siteConfigService) {
        this.siteConfigService = siteConfigService;
    }

    @GetMapping
    public String slider(Model model) {
        model.addAttribute("config", siteConfigService.get());
        return "slider";
    }

    @PostMapping("/logo")
    public String uploadLogo(@RequestParam("logo") MultipartFile file) throws IOException {
        if (!Files.exists(siteImages)) Files.createDirectories(siteImages);
        String filename = "logo-" + System.currentTimeMillis() + getExt(file.getOriginalFilename());
        Path target = siteImages.resolve(filename);
        Files.copy(file.getInputStream(), target);
        SiteConfig cfg = siteConfigService.get();
        cfg.setLogoPath("/images/site/" + filename);
        siteConfigService.save(cfg);
        return "redirect:/admin/slider?ok=logo";
    }

    @PostMapping("/banners")
    public String uploadBanners(@RequestParam("count") int count,
                               @RequestParam("banners") List<MultipartFile> banners) throws IOException {
        if (!Files.exists(siteImages)) Files.createDirectories(siteImages);
        List<String> stored = new ArrayList<>();
        for (MultipartFile f : banners) {
            if (f.isEmpty()) continue;
            String filename = "banner-" + System.currentTimeMillis() + "-" + f.getOriginalFilename().replaceAll("\\s+","_");
            Path target = siteImages.resolve(filename);
            Files.copy(f.getInputStream(), target);
            stored.add("/images/site/" + filename);
        }
        SiteConfig cfg = siteConfigService.get();
        if (!stored.isEmpty()) cfg.setBanners(stored);
        siteConfigService.save(cfg);
        return "redirect:/admin/slider?ok=banners";
    }

    @PostMapping("/social")
    public String updateSocial(@RequestParam Map<String,String> params) {
        SiteConfig cfg = siteConfigService.get();
        cfg.getSocial().put("facebook", params.getOrDefault("facebook",""));
        cfg.getSocial().put("whatsapp", params.getOrDefault("whatsapp",""));
        cfg.getSocial().put("instagram", params.getOrDefault("instagram",""));
        siteConfigService.save(cfg);
        return "redirect:/admin/slider?ok=social";
    }

    @PostMapping("/categoria")
    public String uploadCategoryOverride(@RequestParam("categoria") String categoria,
                                         @RequestParam("imagen") MultipartFile file) throws IOException {
        if (!Files.exists(categoryOverrides)) Files.createDirectories(categoryOverrides);
        String filename = categoria.replaceAll("\\s+","_") + getExt(file.getOriginalFilename());
        Path target = categoryOverrides.resolve(filename);
        Files.copy(file.getInputStream(), target, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
        SiteConfig cfg = siteConfigService.get();
        cfg.getCategoryOverrides().put(categoria, "/images/categories/overrides/" + filename);
        siteConfigService.save(cfg);
        return "redirect:/admin/slider?ok=categoria";
    }

    @PostMapping("/modo-navideno")
    public String toggleModoNavideno(@RequestParam(value = "activo", defaultValue = "false") boolean activo,
                                      @RequestParam(value = "logoNavideno", required = false) MultipartFile logoNavideno) throws IOException {
        SiteConfig cfg = siteConfigService.get();
        cfg.setModoNavideno(activo);
        
        if (logoNavideno != null && !logoNavideno.isEmpty()) {
            if (!Files.exists(siteImages)) Files.createDirectories(siteImages);
            String filename = "logo-navideno-" + System.currentTimeMillis() + getExt(logoNavideno.getOriginalFilename());
            Path target = siteImages.resolve(filename);
            Files.copy(logoNavideno.getInputStream(), target);
            cfg.setLogoNavideno("/images/site/" + filename);
        }
        
        siteConfigService.save(cfg);
        return "redirect:/admin/slider?ok=navidad";
    }

    private String getExt(String name) {
        int i = name.lastIndexOf('.') ;
        return i>0 ? name.substring(i) : "";
    }
}


