package com.example.acceso.service;

import com.example.acceso.model.Usuario;
import com.example.acceso.repository.PerfilRepository;
import com.example.acceso.repository.UsuarioRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PerfilRepository perfilRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository, PerfilRepository perfilRepository) {
        this.usuarioRepository = usuarioRepository;
        this.perfilRepository = perfilRepository;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    @Transactional(readOnly = true)
    public List<Usuario> listarUsuarios() {
        return usuarioRepository.findAllWithPerfilByEstadoNot(2);
    }

    @Transactional
    public Usuario guardarUsuario(Usuario usuario) throws ValidationException {
        try {
            // Validaciones adicionales
            if (usuario.getNombre() == null || usuario.getNombre().trim().isEmpty()) {
                throw new IllegalArgumentException("El nombre es obligatorio");
            }

            if (usuario.getUsuario() == null || usuario.getUsuario().trim().isEmpty()) {
                throw new IllegalArgumentException("El usuario es obligatorio");
            }

            if (usuario.getCorreo() == null || usuario.getCorreo().trim().isEmpty()) {
                throw new IllegalArgumentException("El correo es obligatorio");
            }

            // Normalizar datos
            usuario.setNombre(usuario.getNombre().trim());
            usuario.setUsuario(usuario.getUsuario().trim().toLowerCase());
            usuario.setCorreo(usuario.getCorreo().trim().toLowerCase());

            // Validar duplicados antes de guardar
            validarDuplicados(usuario);

            // Asignar perfil si se proporciona un ID
            if (usuario.getPerfil() != null && usuario.getPerfil().getId() != null) {
                perfilRepository.findById(usuario.getPerfil().getId())
                        .ifPresent(usuario::setPerfil);
            } else {
                // Asegurarse de que el perfil no quede en un estado inconsistente si no se
                // envía
                usuario.setPerfil(null);
            }

            // Manejo de contraseñas
            if (usuario.getId() != null) {
                // Usuario existente - actualización
                Usuario usuarioExistente = obtenerUsuarioPorId(usuario.getId())
                        .orElseThrow(() -> new IllegalArgumentException(
                                "Usuario con ID " + usuario.getId() + " no encontrado para actualizar."));

                // Si no se proporciona nueva contraseña, mantener la actual
                if (usuario.getClave() == null || usuario.getClave().trim().isEmpty()) {
                    usuario.setClave(usuarioExistente.getClave());
                } else {
                    // Encriptar nueva contraseña si se proporcionó una
                    usuario.setClave(passwordEncoder.encode(usuario.getClave().trim()));
                }
            } else {
                // Nuevo usuario
                if (usuario.getClave() == null || usuario.getClave().trim().isEmpty()) {
                    throw new IllegalArgumentException("La contraseña es obligatoria para nuevos usuarios");
                }
                // Encriptar contraseña
                usuario.setClave(passwordEncoder.encode(usuario.getClave().trim()));
                // Asignar estado activo por defecto a nuevos usuarios
                usuario.setEstado(1);
            }

            return usuarioRepository.save(usuario);

        } catch (ValidationException e) {
            // Re-lanzar la excepción de validación para que el controlador la maneje
            throw e;
        } catch (DataIntegrityViolationException e) {
            // Este bloque actúa como una segunda barrera de seguridad para constraints de
            // BD.
            String message = e.getMessage().toLowerCase();
            if (message.contains("uk_usuario")) {
                throw new ValidationException(Map.of("usuario", "El nombre de usuario ya existe."));
            } else if (message.contains("uk_correo")) {
                throw new ValidationException(Map.of("correo", "El correo electrónico ya está registrado."));
            } else {
                throw new RuntimeException("Error de integridad de datos al guardar el usuario.", e);
            }
        } catch (Exception e) {
            throw new RuntimeException("Error al guardar el usuario: " + e.getMessage(), e);
        }
    }

    @Transactional(readOnly = true)
    private void validarDuplicados(Usuario usuario) throws ValidationException {
        Map<String, String> errors = new HashMap<>();
        String nombreUsuario = usuario.getUsuario();
        String correo = usuario.getCorreo();
        Long id = usuario.getId();

        // Si es un nuevo usuario (id es null) o si está actualizando (id no es null)
        if (id == null) {
            if (usuarioRepository.existsByUsuario(nombreUsuario)) {
                errors.put("usuario", "El nombre de usuario ya está en uso.");
            }
            if (usuarioRepository.existsByCorreo(correo)) {
                errors.put("correo", "El correo electrónico ya está registrado.");
            }
        } else {
            if (usuarioRepository.existsByUsuarioAndIdNot(nombreUsuario, id)) {
                errors.put("usuario", "El nombre de usuario ya está en uso por otra cuenta.");
            }
            if (usuarioRepository.existsByCorreoAndIdNot(correo, id)) {
                errors.put("correo", "El correo electrónico ya está registrado en otra cuenta.");
            }
        }

        if (!errors.isEmpty()) {
            throw new ValidationException(errors);
        }
    }

    @Transactional(readOnly = true)
    public long contarUsuarios() {
        // Contamos solo los usuarios que no están eliminados lógicamente
        // Nota: Necesitarás crear este método en tu UsuarioRepository.
        // Ejemplo: long countByEstadoNot(Integer estado);
        return usuarioRepository.countByEstadoNot(2);
    }

    @Transactional(readOnly = true)
    public Optional<Usuario> obtenerUsuarioPorId(Long id) {
        if (id == null || id <= 0) {
            return Optional.empty();
        }
        return usuarioRepository.findById(id);
    }

    @Transactional(readOnly = true)
    public Optional<Usuario> findByUsuario(String usuario) {
        return usuarioRepository.findByUsuario(usuario.trim().toLowerCase());
    }

    @Transactional(readOnly = true)
    public Optional<Usuario> findByUsuarioForLogin(String usuario) {
        return usuarioRepository.findByUsuarioWithPerfilAndOpciones(usuario.trim().toLowerCase());
    }

    @Transactional
    public void eliminarUsuario(Long id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException("ID de usuario invÃ¡lido");
        }

        // Borrado lógico: cambiamos el estado a 2
        Usuario usuario = obtenerUsuarioPorId(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        usuario.setEstado(2); // 2 significa "eliminado"
        usuarioRepository.save(usuario);
    }

    @Transactional
    public Optional<Usuario> cambiarEstadoUsuario(Long id) {
        if (id == null || id <= 0) {
            return Optional.empty();
        }

        return obtenerUsuarioPorId(id).map(usuario -> {
            // Solo alterna entre 0 (inactivo) y 1 (activo)
            if (usuario.getEstado() == 1) {
                usuario.setEstado(0); // Desactivar
            } else if (usuario.getEstado() == 0) {
                usuario.setEstado(1); // Activar
            }
            // No se hace nada si el estado es 2 (eliminado)
            return usuarioRepository.save(usuario);
        });
    }

    /**
     * Verifica si un nombre de usuario ya existe
     */
    @Transactional(readOnly = true)
    public boolean existeUsuario(String nombreUsuario) {
        if (nombreUsuario == null || nombreUsuario.trim().isEmpty()) {
            return false;
        }
        // Utiliza el método eficiente del repositorio
        return usuarioRepository.existsByUsuario(nombreUsuario.trim().toLowerCase());
    }

    /**
     * Verifica si un correo ya existe
     */
    @Transactional(readOnly = true)
    public boolean existeCorreo(String correo) {
        if (correo == null || correo.trim().isEmpty()) {
            return false;
        }
        // Utiliza el método eficiente del repositorio
        return usuarioRepository.existsByCorreo(correo.trim().toLowerCase());
    }

    /**
     * Verifica la contraseña de un usuario
     */
    public boolean verificarContrasena(String contrasenaTextoPlano, String contrasenaEncriptada) {
        return passwordEncoder.matches(contrasenaTextoPlano, contrasenaEncriptada);
    }
}