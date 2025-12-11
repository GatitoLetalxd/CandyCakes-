package com.example.acceso.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.IOException;

@Service
public class SiteConfigService {
    private static final String CONFIG_PATH = "./config/site-config.json";
    private final ObjectMapper mapper = new ObjectMapper();
    private SiteConfig cached;

    public synchronized SiteConfig get() {
        if (cached != null) return cached;
        try {
            File file = new File(CONFIG_PATH);
            if (file.exists()) {
                cached = mapper.readValue(file, SiteConfig.class);
            } else {
                cached = new SiteConfig();
                save(cached);
            }
        } catch (IOException e) {
            cached = new SiteConfig();
        }
        return cached;
    }

    public synchronized void save(SiteConfig cfg) {
        try {
            File file = new File(CONFIG_PATH);
            file.getParentFile().mkdirs();
            mapper.writerWithDefaultPrettyPrinter().writeValue(file, cfg);
            cached = cfg;
        } catch (IOException e) {
            throw new RuntimeException("No se pudo guardar configuración del sitio", e);
        }
    }
}


