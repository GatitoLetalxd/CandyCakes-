package com.example.acceso.service;


import com.example.acceso.model.Producto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Optional;

public interface ProductoService {

    Page<Producto> listarProductos(String searchTerm, Pageable pageable);
    // CRÍTICO: Nuevo método para el catálogo, que acepta categoría y orden
    Page<Producto> getCatalogoProductos(String categoria, String orden, Pageable pageable);
    // MODOFICACIÓN: Ahora incluye el archivo de la foto
    Producto guardarProducto(Producto productoData, MultipartFile fotoFile) throws ValidationException, IOException;

    Optional<Producto> obtenerProductoPorId(Long id);

    void eliminarProducto(Long id);

    Optional<Producto> cambiarEstadoProducto(Long id);

    long contarProductos();
}