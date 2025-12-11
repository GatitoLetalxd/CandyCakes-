package com.example.acceso.repository;

import com.example.acceso.model.Producto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProductoRepository extends JpaRepository<Producto, Long> {

    boolean existsByNombre(String nombre);

    boolean existsByNombreAndIdNot(String nombre, Long id);

    long countByEstadoNot(int estado);
    long countByEstado(int estado);

    /**
     * Busca productos cuyo estado no sea el especificado, incluyendo su categoría
     * y aplicando un término de búsqueda.
     * LEFT JOIN FETCH es para traer la categoría en la misma consulta y evitar N+1.
     * 
     * @param searchTerm El término a buscar en nombre, descripción o nombre de
     *                   categoría.
     * @param pageable   La información de paginación.
     * @return Una página de productos.
     */
    @Query("SELECT p FROM Producto p LEFT JOIN FETCH p.categoria c " +
            "WHERE p.estado <> 2 " +
            // 1. Filtro de Búsqueda
            "AND (:searchTerm IS NULL OR :searchTerm = '' OR p.nombre LIKE %:searchTerm% OR p.descripcion LIKE %:searchTerm% OR c.nombre LIKE %:searchTerm%) " +
            // 2. CRÍTICO: Filtro de Categoría por el NOMBRE de la categoría
            "AND (:categoryName IS NULL OR :categoryName = '' OR c.nombre = :categoryName)")
    Page<Producto> findAllFiltered(
            @Param("searchTerm") String searchTerm,
            @Param("categoryName") String categoryName,
            Pageable pageable
    );
    /**
     * Consulta simple para la gestión administrativa de productos.
     * Evita JOIN para prevenir problemas de paginación.
     */
    @Query("SELECT p FROM Producto p WHERE p.estado = 1 " +
        "AND (:searchTerm IS NULL OR :searchTerm = '' OR p.nombre LIKE %:searchTerm% OR p.descripcion LIKE %:searchTerm%)")
Page<Producto> findAllForAdmin(
        @Param("searchTerm") String searchTerm,
        Pageable pageable
);

    /**
     * Busca un producto por su ID y trae su categoría asociada en la misma consulta
     * para evitar LazyInitializationException.
     * 
     * @param id El ID del producto.
     * @return Un Optional que contiene el producto si se encuentra.
     */
    @Query("SELECT p FROM Producto p JOIN FETCH p.categoria WHERE p.id = :id")
    Optional<Producto> findByIdWithCategoria(@Param("id") Long id);
}
