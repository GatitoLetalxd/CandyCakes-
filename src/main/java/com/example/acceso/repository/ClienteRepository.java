package com.example.acceso.repository;

import com.example.acceso.model.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClienteRepository extends JpaRepository<Cliente, Long> {

    List<Cliente> findAllByEstadoNot(Integer estado);

    Optional<Cliente> findByDniAndEstadoNot(String dni, Integer estado);

    boolean existsByDniAndIdNot(String dni, Long id);

    boolean existsByDni(String dni);

    @Query("SELECT c FROM Cliente c WHERE c.estado != 2 AND " +
           "(LOWER(c.nombres) LIKE LOWER(CONCAT('%', :busqueda, '%')) OR " +
           "LOWER(c.apellidoPaterno) LIKE LOWER(CONCAT('%', :busqueda, '%')) OR " +
           "LOWER(c.apellidoMaterno) LIKE LOWER(CONCAT('%', :busqueda, '%')) OR " +
           "c.dni LIKE CONCAT('%', :busqueda, '%') OR " +
           "c.telefono LIKE CONCAT('%', :busqueda, '%'))")
    List<Cliente> buscarClientes(@Param("busqueda") String busqueda);

    long countByEstadoNot(Integer estado);
}

