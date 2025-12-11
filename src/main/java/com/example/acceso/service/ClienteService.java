package com.example.acceso.service;

import com.example.acceso.model.Cliente;

import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface ClienteService {
    List<Cliente> listarClientes();

    Cliente guardarCliente(Cliente cliente) throws ValidationException;

    Optional<Cliente> obtenerClientePorId(Long id);

    Optional<Cliente> obtenerClientePorDni(String dni);

    void eliminarCliente(Long id);

    Optional<Cliente> cambiarEstadoCliente(Long id);

    long contarClientes();

    List<Cliente> buscarClientes(String busqueda);

    Map<String, String> consultarReniec(String dni) throws Exception;
}

