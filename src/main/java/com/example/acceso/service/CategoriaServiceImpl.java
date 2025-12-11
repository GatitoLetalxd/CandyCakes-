package com.example.acceso.service;

import com.example.acceso.model.Categoria;
import com.example.acceso.repository.CategoriaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class CategoriaServiceImpl implements CategoriaService {

    private final CategoriaRepository categoriaRepository;

    public CategoriaServiceImpl(CategoriaRepository categoriaRepository) {
        this.categoriaRepository = categoriaRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Categoria> listarCategorias() {
        return categoriaRepository.findAllByEstadoNot(2); // No mostrar eliminados
    }

    @Override
    @Transactional
    public Categoria guardarCategoria(Categoria categoria) throws ValidationException {
        if (categoria.getNombre() == null || categoria.getNombre().trim().isEmpty()) {
            throw new ValidationException(Map.of("nombre", "El nombre de la categoría es obligatorio."));
        }
        categoria.setNombre(categoria.getNombre().trim());

        // Validar duplicados
        boolean existe;
        if (categoria.getId() == null) {
            existe = categoriaRepository.existsByNombre(categoria.getNombre());
        } else {
            existe = categoriaRepository.existsByNombreAndIdNot(categoria.getNombre(), categoria.getId());
        }

        if (existe) {
            throw new ValidationException(Map.of("nombre", "El nombre de la categoría ya está en uso."));
        }

        if (categoria.getId() == null) {
            categoria.setEstado(1); // Activo por defecto
        }

        return categoriaRepository.save(categoria);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Categoria> obtenerCategoriaPorId(Long id) {
        return categoriaRepository.findById(id);
    }

    @Override
    @Transactional
    public void eliminarCategoria(Long id) {
        categoriaRepository.findById(id).ifPresent(categoria -> {
            categoria.setEstado(2); // Borrado lógico
            categoriaRepository.save(categoria);
        });
    }

    @Override
    @Transactional
    public Optional<Categoria> cambiarEstadoCategoria(Long id) {
        return categoriaRepository.findById(id).map(categoria -> {
            if (categoria.getEstado() == 1) {
                categoria.setEstado(0); // Desactivar
            } else if (categoria.getEstado() == 0) {
                categoria.setEstado(1); // Activar
            }
            return categoriaRepository.save(categoria);
        });
    }

    @Override
    @Transactional(readOnly = true)
    public long contarCategorias() {
        return categoriaRepository.countByEstadoNot(2); // No contar eliminados
    }
}