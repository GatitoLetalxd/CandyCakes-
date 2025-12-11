package com.example.acceso.service;

import com.example.acceso.model.Cliente;
import com.example.acceso.repository.ClienteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ClienteServiceImpl implements ClienteService {

    private final ClienteRepository clienteRepository;
    private final ReniecService reniecService;

    public ClienteServiceImpl(ClienteRepository clienteRepository, ReniecService reniecService) {
        this.clienteRepository = clienteRepository;
        this.reniecService = reniecService;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Cliente> listarClientes() {
        return clienteRepository.findAllByEstadoNot(2); // No mostrar eliminados
    }

    @Override
    @Transactional
    public Cliente guardarCliente(Cliente cliente) throws ValidationException {
        // Validar DNI
        if (cliente.getDni() == null || cliente.getDni().trim().isEmpty()) {
            throw new ValidationException(Map.of("dni", "El DNI es obligatorio."));
        }

        // Validar formato de DNI
        if (!cliente.getDni().matches("\\d{8}")) {
            throw new ValidationException(Map.of("dni", "El DNI debe tener 8 dígitos."));
        }

        cliente.setDni(cliente.getDni().trim());

        // Validar nombres
        if (cliente.getNombres() == null || cliente.getNombres().trim().isEmpty()) {
            throw new ValidationException(Map.of("nombres", "Los nombres son obligatorios."));
        }
        cliente.setNombres(cliente.getNombres().trim());

        // Validar duplicados de DNI
        boolean existe;
        if (cliente.getId() == null) {
            existe = clienteRepository.existsByDni(cliente.getDni());
        } else {
            existe = clienteRepository.existsByDniAndIdNot(cliente.getDni(), cliente.getId());
        }

        if (existe) {
            throw new ValidationException(Map.of("dni", "Ya existe un cliente con este DNI."));
        }

        // Limpiar campos opcionales
        if (cliente.getApellidoPaterno() != null) {
            cliente.setApellidoPaterno(cliente.getApellidoPaterno().trim());
        }
        if (cliente.getApellidoMaterno() != null) {
            cliente.setApellidoMaterno(cliente.getApellidoMaterno().trim());
        }
        if (cliente.getTelefono() != null) {
            cliente.setTelefono(cliente.getTelefono().trim());
        }
        if (cliente.getEmail() != null) {
            cliente.setEmail(cliente.getEmail().trim());
        }

        if (cliente.getId() == null) {
            cliente.setEstado(1); // Activo por defecto
        }

        return clienteRepository.save(cliente);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Cliente> obtenerClientePorId(Long id) {
        return clienteRepository.findById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Cliente> obtenerClientePorDni(String dni) {
        return clienteRepository.findByDniAndEstadoNot(dni, 2);
    }

    @Override
    @Transactional
    public void eliminarCliente(Long id) {
        Optional<Cliente> clienteOpt = clienteRepository.findById(id);
        if (clienteOpt.isPresent()) {
            Cliente cliente = clienteOpt.get();
            cliente.setEstado(2); // Eliminado lógico
            clienteRepository.save(cliente);
        }
    }

    @Override
    @Transactional
    public Optional<Cliente> cambiarEstadoCliente(Long id) {
        Optional<Cliente> clienteOpt = clienteRepository.findById(id);
        if (clienteOpt.isPresent()) {
            Cliente cliente = clienteOpt.get();
            // Alternar entre activo (1) e inactivo (0)
            cliente.setEstado(cliente.getEstado() == 1 ? 0 : 1);
            return Optional.of(clienteRepository.save(cliente));
        }
        return Optional.empty();
    }

    @Override
    @Transactional(readOnly = true)
    public long contarClientes() {
        return clienteRepository.countByEstadoNot(2);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Cliente> buscarClientes(String busqueda) {
        if (busqueda == null || busqueda.trim().isEmpty()) {
            return listarClientes();
        }
        return clienteRepository.buscarClientes(busqueda.trim());
    }

    @Override
    public Map<String, String> consultarReniec(String dni) throws Exception {
        return reniecService.buscarPorDni(dni);
    }
}

