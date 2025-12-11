package com.example.acceso.service;

import com.example.acceso.model.Categoria;

import java.util.List;
import java.util.Optional;

public interface CategoriaService {
    List<Categoria> listarCategorias();

    Categoria guardarCategoria(Categoria categoria) throws ValidationException;

    Optional<Categoria> obtenerCategoriaPorId(Long id);

    void eliminarCategoria(Long id);

    Optional<Categoria> cambiarEstadoCategoria(Long id);

    long contarCategorias();
}