package com.example.acceso.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.http.client.HttpComponentsClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.apache.hc.client5.http.impl.classic.CloseableHttpClient;
import org.apache.hc.client5.http.impl.classic.HttpClients;
import org.apache.hc.client5.http.impl.io.PoolingHttpClientConnectionManagerBuilder;
import org.apache.hc.client5.http.io.HttpClientConnectionManager;
import org.apache.hc.client5.http.ssl.SSLConnectionSocketFactory;
import org.apache.hc.client5.http.ssl.NoopHostnameVerifier;
import org.apache.hc.client5.http.ssl.TrustAllStrategy;
import org.apache.hc.core5.ssl.SSLContextBuilder;

import java.util.HashMap;
import java.util.Map;

@Service
public class ReniecService {

    @Value("${apiperu.token:}")
    private String API_TOKEN;
    
    private static final String API_PERU_URL = "https://apiperu.dev/api/dni ";
    
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public ReniecService() {
        // Configurar RestTemplate con SSL personalizado
        this.restTemplate = createRestTemplateWithSSL();
        this.objectMapper = new ObjectMapper();
    }

    /**
     * Crea un RestTemplate configurado para manejar SSL correctamente
     */
    private RestTemplate createRestTemplateWithSSL() {
        try {
            // Crear SSLContext que acepta todos los certificados
            var sslContext = SSLContextBuilder.create()
                    .loadTrustMaterial(new TrustAllStrategy())
                    .build();
            
            // Crear SSLConnectionSocketFactory con NoopHostnameVerifier
            // Esto soluciona el problema "unrecognized_name"
            var sslSocketFactory = new SSLConnectionSocketFactory(
                    sslContext,
                    NoopHostnameVerifier.INSTANCE  // No verifica hostname
            );
            
            // Configurar el ConnectionManager con SSL
            HttpClientConnectionManager connectionManager = PoolingHttpClientConnectionManagerBuilder.create()
                    .setSSLSocketFactory(sslSocketFactory)
                    .build();
            
            // Crear HttpClient con configuración completa
            CloseableHttpClient httpClient = HttpClients.custom()
                    .setConnectionManager(connectionManager)
                    .disableRedirectHandling()  // Manejar redirecciones manualmente si es necesario
                    .build();
            
            // Crear factory con el HttpClient configurado
            HttpComponentsClientHttpRequestFactory requestFactory = 
                    new HttpComponentsClientHttpRequestFactory(httpClient);
            requestFactory.setConnectTimeout(15000); // 15 segundos conexión
            requestFactory.setConnectionRequestTimeout(15000); // 15 segundos request
            
            System.out.println("✅ SSL configurado correctamente con NoopHostnameVerifier");
            
            return new RestTemplate(requestFactory);
            
        } catch (Exception e) {
            System.err.println("⚠️ Error configurando SSL: " + e.getMessage());
            e.printStackTrace();
            // Si falla, retornar RestTemplate estándar
            return new RestTemplate();
        }
    }

    /**
     * Busca información de una persona por DNI usando API Perú
     * @param dni DNI a buscar
     * @return Map con los datos de la persona o null si no se encuentra
     */
    public Map<String, String> buscarPorDni(String dni) {
        try {
            if (API_TOKEN == null || API_TOKEN.isBlank()) {
                throw new IllegalStateException("Configurar 'apiperu.token' en application.properties");
            }
            
            // Validar formato de DNI
            if (!dni.matches("\\d{8}")) {
                throw new IllegalArgumentException("DNI debe tener 8 dígitos");
            }
            
            // Configurar headers
            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "Bearer " + API_TOKEN);
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Accept", "application/json");
            // Agregar User-Agent para evitar bloqueos
            headers.set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36");
            
            HttpEntity<String> entity = new HttpEntity<>(headers);
            
            // Construir URL con el DNI
            String url = API_PERU_URL + "/" + dni;
            
            System.out.println(" Consultando API Perú para DNI: " + dni);
            System.out.println(" URL: " + url);
            
            // Realizar la petición GET
            ResponseEntity<String> response = restTemplate.exchange(
                url,
                HttpMethod.GET,
                entity,
                String.class
            );

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                String responseBody = response.getBody();
                
                System.out.println("📄 Respuesta recibida: " + responseBody.substring(0, Math.min(200, responseBody.length())));
                
                // Verificar que sea JSON válido
                if (responseBody.trim().startsWith("<")) {
                    System.err.println(" API Perú devolvió HTML en lugar de JSON");
                    throw new RuntimeException("Respuesta inválida de la API");
                }
                
                try {
                    JsonNode jsonNode = objectMapper.readTree(responseBody);
                    
                    // API Perú estructura de respuesta:
                    // {
                    //   "success": true,
                    //   "data": {
                    //     "numero": "12345678",
                    //     "nombre_completo": "JUAN CARLOS PEREZ GOMEZ",
                    //     "nombres": "JUAN CARLOS",
                    //     "apellido_paterno": "PEREZ",
                    //     "apellido_materno": "GOMEZ",
                    //     "codigo_verificacion": "1"
                    //   }
                    // }
                    
                    if (jsonNode.has("success") && jsonNode.get("success").asBoolean()) {
                        JsonNode dataNode = jsonNode.get("data");
                        
                        if (dataNode != null) {
                            Map<String, String> datos = new HashMap<>();
                            
                            String nombreCompleto = getValue(dataNode, "nombre_completo");
                            String nombres = getValue(dataNode, "nombres");
                            String apellidoPaterno = getValue(dataNode, "apellido_paterno");
                            String apellidoMaterno = getValue(dataNode, "apellido_materno");
                            
                            if (nombreCompleto != null) {
                                datos.put("nombreCompleto", nombreCompleto);
                            }
                            
                            if (nombres != null) {
                                datos.put("nombres", nombres);
                            }
                            
                            if (apellidoPaterno != null) {
                                datos.put("apellidoPaterno", apellidoPaterno);
                            }
                            
                            if (apellidoMaterno != null) {
                                datos.put("apellidoMaterno", apellidoMaterno);
                            }
                            
                            datos.put("dni", dni);
                            
                            System.out.println(" Datos obtenidos de API Perú: " + nombreCompleto);
                            
                            return datos;
                        }
                    } else {
                        // Verificar si hay un mensaje de error
                        if (jsonNode.has("message")) {
                            String mensaje = jsonNode.get("message").asText();
                            throw new RuntimeException("API Perú: " + mensaje);
                        }
                        throw new RuntimeException("No se encontraron datos para el DNI proporcionado");
                    }
                    
                } catch (com.fasterxml.jackson.core.JsonParseException jpe) {
                    System.err.println(" Error al parsear JSON:");
                    System.err.println(responseBody.substring(0, Math.min(300, responseBody.length())));
                    throw new RuntimeException("Respuesta inválida de API Perú");
                }
            }
            
            throw new RuntimeException("API Perú respondió con estado: " + response.getStatusCode());
            
        } catch (RestClientResponseException rcre) {
            String body = rcre.getResponseBodyAsString();
            System.err.println(" API Perú error " + rcre.getRawStatusCode() + ": " + body);
            
            if (rcre.getRawStatusCode() == 401 || rcre.getRawStatusCode() == 403) {
                throw new RuntimeException("Token de API Perú inválido o expirado. Verifica tu token en https://apiperu.dev/");
            } else if (rcre.getRawStatusCode() == 404) {
                throw new RuntimeException("No se encontraron datos para el DNI proporcionado");
            } else if (rcre.getRawStatusCode() == 429) {
                throw new RuntimeException("Límite de peticiones excedido. Intenta nuevamente en unos minutos");
            }
            
            throw new RuntimeException("Error al consultar API Perú: " + rcre.getMessage());
            
        } catch (IllegalArgumentException | IllegalStateException e) {
            throw e;
        } catch (Exception e) {
            System.err.println(" Error inesperado: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("No se pudo consultar la API de DNI: " + e.getMessage());
        }
    }

    private String getValue(JsonNode node, String field) {
        JsonNode fieldNode = node.get(field);
        return fieldNode != null && !fieldNode.isNull() && !fieldNode.asText().isBlank() 
            ? fieldNode.asText().trim() 
            : null;
    }
}