package com.example.acceso.service;

import com.example.acceso.model.Venta;
import com.example.acceso.model.VentaJsonDTO;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

/**
 * Servicio para guardar ventas en archivo JSON
 */
@Service
public class VentaJsonService {
    private static final String VENTAS_JSON_PATH = "./config/ventas.json";
    private final ObjectMapper mapper;

    public VentaJsonService() {
        this.mapper = new ObjectMapper();
        this.mapper.registerModule(new JavaTimeModule());
        this.mapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        this.mapper.enable(SerializationFeature.INDENT_OUTPUT);
    }

    /**
     * Guarda una venta en el archivo JSON
     * Si la venta ya existe (mismo ID), la actualiza
     * Si no existe, la agrega a la lista
     */
    public synchronized void guardarVenta(Venta venta) {
        try {
            File file = new File(VENTAS_JSON_PATH);
            List<VentaJsonDTO> ventas = new ArrayList<>();

            // Si el archivo existe, leer las ventas existentes
            if (file.exists()) {
                try {
                    VentaJsonDTO[] ventasArray = mapper.readValue(file, VentaJsonDTO[].class);
                    if (ventasArray != null) {
                        for (VentaJsonDTO v : ventasArray) {
                            ventas.add(v);
                        }
                    }
                } catch (IOException e) {
                    System.err.println("Error al leer archivo de ventas JSON: " + e.getMessage());
                    // Continuar con lista vacía si hay error al leer
                }
            }

            // Convertir la venta a DTO
            VentaJsonDTO ventaDTO = new VentaJsonDTO(venta);

            // Buscar si la venta ya existe (por ID)
            boolean encontrada = false;
            for (int i = 0; i < ventas.size(); i++) {
                if (ventas.get(i).getId() != null && ventas.get(i).getId().equals(ventaDTO.getId())) {
                    // Actualizar venta existente
                    ventas.set(i, ventaDTO);
                    encontrada = true;
                    break;
                }
            }

            // Si no se encontró, agregar nueva venta
            if (!encontrada) {
                ventas.add(ventaDTO);
            }

            // Asegurar que el directorio existe
            file.getParentFile().mkdirs();

            // Guardar la lista actualizada
            mapper.writerWithDefaultPrettyPrinter().writeValue(file, ventas);

            System.out.println("✓ Venta " + (encontrada ? "actualizada" : "guardada") + " en JSON: " + venta.getNumeroVenta());
            System.out.println("  Archivo: " + file.getAbsolutePath());

        } catch (IOException e) {
            System.err.println("✗ Error al guardar venta en JSON: " + e.getMessage());
            e.printStackTrace();
            // No lanzar excepción para no interrumpir el flujo principal
        }
    }

    /**
     * Obtiene todas las ventas del archivo JSON
     */
    public synchronized List<VentaJsonDTO> obtenerVentas() {
        try {
            File file = new File(VENTAS_JSON_PATH);
            if (file.exists()) {
                VentaJsonDTO[] ventasArray = mapper.readValue(file, VentaJsonDTO[].class);
                if (ventasArray != null) {
                    return List.of(ventasArray);
                }
            }
        } catch (IOException e) {
            System.err.println("Error al leer ventas del archivo JSON: " + e.getMessage());
        }
        return new ArrayList<>();
    }
}

