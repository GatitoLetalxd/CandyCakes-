package com.example.acceso.service;

import com.example.acceso.model.Perfil;
import com.example.acceso.model.Opcion;
import com.example.acceso.repository.PerfilRepository;
import com.example.acceso.repository.UsuarioRepository;
import com.example.acceso.repository.OpcionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class PerfilServiceImpl implements PerfilService {

    private final PerfilRepository perfilRepository;
    private final OpcionRepository opcionRepository;
    private final UsuarioRepository usuarioRepository;

    public PerfilServiceImpl(PerfilRepository perfilRepository, OpcionRepository opcionRepository,
            UsuarioRepository usuarioRepository) {
        this.perfilRepository = perfilRepository;
        this.opcionRepository = opcionRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Perfil> listarPerfilesActivos() {
        return perfilRepository.findByEstado(1); // 1 = Activo
    }

    @Override
    @Transactional(readOnly = true)
    public List<Perfil> listarTodosLosPerfiles() {
        return perfilRepository.findAllWithOpciones();
    }

    @Override
    @Transactional
    public Perfil guardarPerfil(Perfil perfil) {
        return perfilRepository.save(perfil);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Perfil> obtenerPerfilPorId(Long id) {
        return perfilRepository.findById(id);
    }

    @Override
    @Transactional
    public Optional<Perfil> cambiarEstadoPerfil(Long id) {
        return perfilRepository.findById(id).map(perfil -> {
            if (perfil.getEstado() == 1) {
                perfil.setEstado(0); // Desactivar
            } else if (perfil.getEstado() == 0) {
                perfil.setEstado(1); // Activar
            }
            return perfilRepository.save(perfil);
        });
    }

    @Override
    @Transactional(readOnly = true)
    public List<Opcion> listarTodasLasOpciones() {
        return opcionRepository.findAll();
    }

    @Override
    @Transactional
    public void eliminarPerfil(Long id) {
        // Validación: Comprobar si el perfil está en uso por algún usuario.
        if (usuarioRepository.existsByPerfilId(id)) {
            // Si está en uso, lanzar una excepción para prevenir el borrado.
            throw new IllegalStateException(
                    "No se puede eliminar el perfil porque está asignado a uno o más usuarios.");
        }
        // Borrado lógico en lugar de físico
        perfilRepository.findById(id).ifPresent(perfil -> {
            perfil.setEstado(2); // 2 = Eliminado
            perfilRepository.save(perfil);
        });
    }
}