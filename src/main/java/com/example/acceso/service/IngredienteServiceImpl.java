package com.example.acceso.service;

import com.example.acceso.model.Ingrediente;
import com.example.acceso.repository.IngredienteRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class IngredienteServiceImpl implements IngredienteService {

    private final IngredienteRepository ingredienteRepository;

    public IngredienteServiceImpl(IngredienteRepository ingredienteRepository) {
        this.ingredienteRepository = ingredienteRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public Page<Ingrediente> listarIngredientes(String searchTerm, Pageable pageable) {
        return ingredienteRepository.findAllFiltered(searchTerm, pageable);
    }

    @Override
    @Transactional
    public Ingrediente guardarIngrediente(Ingrediente ingrediente) throws ValidationException {
        System.out.println("🚀 INICIANDO guardarIngrediente");
        System.out.println("📝 Datos del ingrediente: " + ingrediente);

        // Validaciones básicas
        if (ingrediente.getNombre() == null || ingrediente.getNombre().trim().isEmpty()) {
            throw new ValidationException(Map.of("nombre", "El nombre del ingrediente es obligatorio."));
        }

        if (ingrediente.getCantidadActual() == null || ingrediente.getCantidadActual().compareTo(BigDecimal.ZERO) < 0) {
            throw new ValidationException(Map.of("cantidadActual", "La cantidad actual debe ser mayor o igual a 0."));
        }

        if (ingrediente.getStockMinimo() == null || ingrediente.getStockMinimo().compareTo(BigDecimal.ZERO) < 0) {
            throw new ValidationException(Map.of("stockMinimo", "El stock mínimo debe ser mayor o igual a 0."));
        }

        if (ingrediente.getUnidad() == null || ingrediente.getUnidad().trim().isEmpty()) {
            throw new ValidationException(Map.of("unidad", "La unidad es obligatoria."));
        }

        // Validar duplicados
        boolean existe;
        if (ingrediente.getId() == null) {
            existe = ingredienteRepository.existsByNombre(ingrediente.getNombre().trim());
        } else {
            existe = ingredienteRepository.existsByNombreAndIdNot(ingrediente.getNombre().trim(), ingrediente.getId());
        }

        if (existe) {
            throw new ValidationException(Map.of("nombre", "Ya existe un ingrediente con ese nombre."));
        }

        // Limpiar datos
        ingrediente.setNombre(ingrediente.getNombre().trim());
        ingrediente.setUnidad(ingrediente.getUnidad().trim());

        if (ingrediente.getId() == null) {
            ingrediente.setEstado(1); // Activo por defecto
            System.out.println("🆕 Creando nuevo ingrediente");
        } else {
            System.out.println("🔄 Actualizando ingrediente existente");
        }

        try {
            Ingrediente resultado = ingredienteRepository.save(ingrediente);
            System.out.println("✅ Ingrediente guardado exitosamente - ID: " + resultado.getId());
            return resultado;
        } catch (Exception e) {
            System.err.println("❌ ERROR al guardar ingrediente: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Error al guardar el ingrediente en la base de datos: " + e.getMessage(), e);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Ingrediente> obtenerIngredientePorId(Long id) {
        return ingredienteRepository.findById(id);
    }

    @Override
    @Transactional
    public void eliminarIngrediente(Long id) {
        ingredienteRepository.findById(id).ifPresent(ingrediente -> {
            ingrediente.setEstado(2); // Borrado lógico
            ingredienteRepository.save(ingrediente);
            System.out.println("🗑️ Ingrediente eliminado: " + ingrediente.getNombre());
        });
    }

    @Override
    @Transactional
    public Optional<Ingrediente> cambiarEstadoIngrediente(Long id) {
        return ingredienteRepository.findById(id).map(ingrediente -> {
            ingrediente.setEstado(ingrediente.getEstado() == 1 ? 0 : 1);
            Ingrediente resultado = ingredienteRepository.save(ingrediente);
            System.out.println("🔄 Estado del ingrediente cambiado: " + ingrediente.getNombre() + " -> " + (resultado.getEstado() == 1 ? "Activo" : "Inactivo"));
            return resultado;
        });
    }

    @Override
    @Transactional(readOnly = true)
    public long contarIngredientes() {
        return ingredienteRepository.countByEstado(1);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Ingrediente> obtenerIngredientesBajoStock() {
        List<Ingrediente> bajoStock = ingredienteRepository.findBajoStockMinimo();
        System.out.println("⚠️ Ingredientes bajo stock mínimo: " + bajoStock.size());
        return bajoStock;
    }

    @Override
    @Transactional
    public Ingrediente actualizarCantidad(Long id, BigDecimal nuevaCantidad) throws ValidationException {
        if (nuevaCantidad.compareTo(BigDecimal.ZERO) < 0) {
            throw new ValidationException(Map.of("cantidad", "La cantidad no puede ser negativa."));
        }

        return ingredienteRepository.findById(id)
                .map(ingrediente -> {
                    ingrediente.setCantidadActual(nuevaCantidad);
                    Ingrediente resultado = ingredienteRepository.save(ingrediente);
                    System.out.println("📊 Cantidad actualizada: " + ingrediente.getNombre() + " -> " + nuevaCantidad + " " + ingrediente.getUnidad());
                    return resultado;
                })
                .orElseThrow(() -> new RuntimeException("Ingrediente no encontrado"));
    }

    @Override
    @Transactional
    public Ingrediente ajustarStock(Long id, BigDecimal cantidadAjuste, String motivo) throws ValidationException {
        return ingredienteRepository.findById(id)
                .map(ingrediente -> {
                    BigDecimal nuevaCantidad = ingrediente.getCantidadActual().add(cantidadAjuste);
                    if (nuevaCantidad.compareTo(BigDecimal.ZERO) < 0) {
                        throw new RuntimeException("No se puede tener cantidad negativa");
                    }
                    ingrediente.setCantidadActual(nuevaCantidad);
                    Ingrediente resultado = ingredienteRepository.save(ingrediente);
                    System.out.println("📈 Stock ajustado: " + ingrediente.getNombre() + " " + 
                                     (cantidadAjuste.compareTo(BigDecimal.ZERO) > 0 ? "+" : "") + 
                                     cantidadAjuste + " " + ingrediente.getUnidad() + " (" + motivo + ")");
                    return resultado;
                })
                .orElseThrow(() -> new RuntimeException("Ingrediente no encontrado"));
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> obtenerEstadisticasInventario() {
        Map<String, Object> estadisticas = new HashMap<>();
        
        long totalIngredientes = ingredienteRepository.countByEstado(1);
        List<Ingrediente> bajoStock = ingredienteRepository.findBajoStockMinimo();
        
        estadisticas.put("totalIngredientes", totalIngredientes);
        estadisticas.put("bajoStock", bajoStock.size());
        estadisticas.put("ingredientesBajoStock", bajoStock);
        
        // Calcular valor total del inventario
        BigDecimal valorTotal = ingredienteRepository.findAll().stream()
                .filter(i -> i.getEstado() == 1 && i.getCostoUnitario() != null)
                .map(i -> i.getCantidadActual().multiply(i.getCostoUnitario()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        estadisticas.put("valorTotalInventario", valorTotal);
        
        return estadisticas;
    }
}
