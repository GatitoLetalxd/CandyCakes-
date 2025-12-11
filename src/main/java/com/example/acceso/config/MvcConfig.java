package com.example.acceso.config; // 🚨 Asegúrate de usar tu paquete 'config'

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;

@Configuration
public class MvcConfig implements WebMvcConfigurer {

    // Inyecta la ruta de la carpeta de uploads (asumiendo que es './fotos/')
    @Value("${file.upload-dir}")
    private String uploadDir;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Normalizar la ruta para que funcione tanto con rutas relativas como absolutas
        String normalizedPath = uploadDir;
        
        // Si es una ruta relativa, convertirla a absoluta basada en el directorio de trabajo
        if (!Paths.get(uploadDir).isAbsolute()) {
            // Obtener el directorio de trabajo actual y construir la ruta absoluta
            String workingDir = System.getProperty("user.dir");
            normalizedPath = Paths.get(workingDir, uploadDir).toAbsolutePath().toString();
        }
        
        // Asegurar que termine con /
        if (!normalizedPath.endsWith("/") && !normalizedPath.endsWith("\\")) {
            normalizedPath += "/";
        }
        
        // Mapea la URL '/uploads/productos/' (usada en JS) a la carpeta física
        registry.addResourceHandler("/uploads/productos/**")
                // CRÍTICO: Debe ser 'file:' y la ruta de la carpeta.
                // Usar ruta absoluta normalizada para evitar problemas con rutas relativas
                .addResourceLocations("file:" + normalizedPath)
                // Deshabilita el cache para que las imágenes se actualicen inmediatamente
                .setCachePeriod(0);
    }
}