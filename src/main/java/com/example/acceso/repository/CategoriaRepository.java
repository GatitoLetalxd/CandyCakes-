package com.example.acceso.repository;

import com.example.acceso.model.Categoria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CategoriaRepository extends JpaRepository<Categoria, Long> {

    List<Categoria> findAllByEstadoNot(int estado);

    boolean existsByNombreAndIdNot(String nombre, Long id);

    boolean existsByNombre(String nombre);

    long countByEstadoNot(int estado);
}