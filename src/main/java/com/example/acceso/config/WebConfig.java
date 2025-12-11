package com.example.acceso.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.lang.NonNull;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${comprobante.upload-dir:./comprobantes/}")
    private String comprobanteDir;

    @Override
    public void addResourceHandlers(@NonNull ResourceHandlerRegistry registry) {
        // Recursos estáticos del classpath
        registry.addResourceHandler("/css/**")
                .addResourceLocations("classpath:/static/css/")
                .setCachePeriod(0);

        registry.addResourceHandler("/js/**")
                .addResourceLocations("classpath:/static/js/")
                .setCachePeriod(0);

        registry.addResourceHandler("/images/**")
                .addResourceLocations("classpath:/static/images/")
                .setCachePeriod(0);

        // Comprobantes desde el sistema de archivos
        String location = ensureFilePrefix(comprobanteDir);
        registry.addResourceHandler("/comprobantes/**")
                .addResourceLocations(location)
                .setCachePeriod(0);

        // Imágenes del sitio administrables (logo/banners)
        registry.addResourceHandler("/images/site/**")
                .addResourceLocations("file:./site-images/")
                .setCachePeriod(0);

        // Overrides de categorías
        registry.addResourceHandler("/images/categories/overrides/**")
                .addResourceLocations("file:./category-overrides/")
                .setCachePeriod(0);
    }

    @Override
    public void addCorsMappings(@NonNull CorsRegistry registry) {
        // CORS básico para APIs (ajustar según necesidad)
        registry.addMapping("/usuarios/api/**")
                .allowedOrigins("http://localhost:8080")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }

    private String ensureFilePrefix(String path) {
        if (path == null) return "file:./comprobantes/";
        String normalized = path.replace("\\", "/");
        if (!normalized.endsWith("/")) {
            normalized = normalized + "/";
        }
        if (!normalized.startsWith("file:")) {
            normalized = "file:" + normalized;
        }
        return normalized;
    }
}