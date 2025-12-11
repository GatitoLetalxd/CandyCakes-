package com.example.acceso.service;

import com.example.acceso.model.Ingrediente;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;

public interface IngredienteService {

    /**
     * Lista ingredientes con filtro de búsqueda
     */
    Page<Ingrediente> listarIngredientes(String searchTerm, Pageable pageable);

    /**
     * Guarda un ingrediente (creación o actualización)
     */
    Ingrediente guardarIngrediente(Ingrediente ingrediente) throws ValidationException;

    /**
     * Obtiene un ingrediente por ID
     */
    Optional<Ingrediente> obtenerIngredientePorId(Long id);

    /**
     * Elimina un ingrediente (borrado lógico)
     */
    void eliminarIngrediente(Long id);

    /**
     * Cambia el estado de un ingrediente (activo/inactivo)
     */
    Optional<Ingrediente> cambiarEstadoIngrediente(Long id);

    /**
     * Cuenta ingredientes activos
     */
    long contarIngredientes();

    /**
     * Obtiene ingredientes que están bajo stock mínimo
     */
    List<Ingrediente> obtenerIngredientesBajoStock();

    /**
     * Actualiza la cantidad de un ingrediente
     */
    Ingrediente actualizarCantidad(Long id, java.math.BigDecimal nuevaCantidad) throws ValidationException;

    /**
     * Ajusta el stock de un ingrediente (suma o resta)
     */
    Ingrediente ajustarStock(Long id, java.math.BigDecimal cantidadAjuste, String motivo) throws ValidationException;

    /**
     * Obtiene estadísticas del inventario
     */
    java.util.Map<String, Object> obtenerEstadisticasInventario();
}
