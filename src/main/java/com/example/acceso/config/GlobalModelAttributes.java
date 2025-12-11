package com.example.acceso.config;

import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ModelAttribute;

@ControllerAdvice
public class GlobalModelAttributes {
    private final SiteConfigService siteConfigService;

    public GlobalModelAttributes(SiteConfigService siteConfigService) {
        this.siteConfigService = siteConfigService;
    }

    @ModelAttribute("site")
    public SiteConfig site() {
        return siteConfigService.get();
    }
}


