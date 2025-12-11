package com.example.acceso.repository;

import com.example.acceso.model.Ingrediente;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface IngredienteRepository extends JpaRepository<Ingrediente, Long> {

    /**
     * Busca ingredientes activos con filtro de búsqueda
     */
    @Query("SELECT i FROM Ingrediente i WHERE i.estado <> 2 " +
            "AND (:searchTerm IS NULL OR :searchTerm = '' OR i.nombre LIKE %:searchTerm% OR i.descripcion LIKE %:searchTerm%)")
    Page<Ingrediente> findAllFiltered(@Param("searchTerm") String searchTerm, Pageable pageable);

    /**
     * Busca ingredientes que están bajo stock mínimo
     */
    @Query("SELECT i FROM Ingrediente i WHERE i.estado = 1 AND i.cantidadActual <= i.stockMinimo")
    List<Ingrediente> findBajoStockMinimo();

    /**
     * Cuenta ingredientes activos
     */
    long countByEstado(int estado);

    /**
     * Cuenta ingredientes que no están eliminados
     */
    long countByEstadoNot(int estado);

    /**
     * Verifica si existe un ingrediente con el mismo nombre
     */
    boolean existsByNombre(String nombre);

    /**
     * Verifica si existe un ingrediente con el mismo nombre excluyendo un ID
     */
    boolean existsByNombreAndIdNot(String nombre, Long id);

    /**
     * Busca ingredientes por nombre (para autocompletado)
     */
    @Query("SELECT i FROM Ingrediente i WHERE i.estado = 1 AND i.nombre LIKE %:nombre%")
    List<Ingrediente> findByNombreContaining(@Param("nombre") String nombre);

    /**
     * Busca ingredientes por unidad
     */
    List<Ingrediente> findByUnidadAndEstado(String unidad, int estado);

    /**
     * Busca ingredientes por proveedor
     */
    List<Ingrediente> findByProveedorAndEstado(String proveedor, int estado);
}
