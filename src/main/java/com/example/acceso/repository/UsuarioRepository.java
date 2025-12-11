package com.example.acceso.repository;

import com.example.acceso.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.repository.query.Param;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    // Métodos para encontrar usuarios por sus propiedades únicas
    Optional<Usuario> findByUsuario(String usuario);

    Optional<Usuario> findByCorreo(String correo);

    // Métodos para verificar la existencia de usuarios
    boolean existsByUsuario(String usuario);

    boolean existsByCorreo(String correo);

    // Métodos para el borrado lógico
    List<Usuario> findAllByEstadoNot(Integer estado);

    long countByEstadoNot(Integer estado);

    /**
     * Verifica si existe un usuario con el mismo nombre de usuario,
     * excluyendo un ID específico.
     * Útil para la validación al actualizar.
     */
    boolean existsByUsuarioAndIdNot(String usuario, Long id);

    /**
     * Verifica si existe un usuario con el mismo correo, excluyendo un ID
     * específico.
     */
    boolean existsByCorreoAndIdNot(String correo, Long id);

    @Query("SELECT u FROM Usuario u JOIN FETCH u.perfil WHERE u.estado <> :estado")
    List<Usuario> findAllWithPerfilByEstadoNot(@Param("estado") Integer estado);

    @Query("SELECT count(u) > 0 FROM Usuario u WHERE u.perfil.id = :perfilId")
    boolean existsByPerfilId(@Param("perfilId") Long perfilId);

    @Query("SELECT u FROM Usuario u LEFT JOIN FETCH u.perfil p LEFT JOIN FETCH p.opciones WHERE u.usuario = :usuario")
    Optional<Usuario> findByUsuarioWithPerfilAndOpciones(@Param("usuario") String usuario);
}