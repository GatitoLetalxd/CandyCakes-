package com.example.acceso.service;

import com.example.acceso.model.PasteleroDisponibilidad;
import com.example.acceso.model.ReservaPastelero;
import com.example.acceso.repository.PasteleroDisponibilidadRepository;
import com.example.acceso.repository.ReservaPasteleroRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class PasteleroAgendaService {

    private final PasteleroDisponibilidadRepository disponibilidadRepository;
    private final ReservaPasteleroRepository reservaRepository;

    public PasteleroAgendaService(PasteleroDisponibilidadRepository disponibilidadRepository,
                                  ReservaPasteleroRepository reservaRepository) {
        this.disponibilidadRepository = disponibilidadRepository;
        this.reservaRepository = reservaRepository;
    }

    @Transactional(readOnly = true)
    public List<PasteleroDisponibilidad> listarDisponibilidad(LocalDate desde, LocalDate hasta) {
        if (desde == null) {
            desde = LocalDate.now();
        }
        if (hasta != null) {
            return disponibilidadRepository.findByFechaBetweenAndDisponibleTrueOrderByFechaAscHoraInicioAsc(desde, hasta);
        }
        return disponibilidadRepository.findByFechaGreaterThanEqualAndDisponibleTrueOrderByFechaAscHoraInicioAsc(desde);
    }

    @Transactional(readOnly = true)
    public List<PasteleroDisponibilidad> listarDisponibilidadAdmin(LocalDate desde, LocalDate hasta) {
        if (desde == null) {
            desde = LocalDate.now();
        }
        if (hasta == null) {
            hasta = desde.plusDays(60);
        }
        return disponibilidadRepository.findByFechaBetweenOrderByFechaAscHoraInicioAsc(desde, hasta);
    }

    @Transactional
    public PasteleroDisponibilidad guardarDisponibilidad(PasteleroDisponibilidad disponibilidad) {
        return disponibilidadRepository.save(disponibilidad);
    }

    @Transactional
    public PasteleroDisponibilidad actualizarDisponibilidad(Long id, boolean disponible, String comentario) {
        PasteleroDisponibilidad disponibilidad = disponibilidadRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Disponibilidad no encontrada"));
        disponibilidad.setDisponible(disponible);
        disponibilidad.setComentario(comentario);
        return disponibilidadRepository.save(disponibilidad);
    }

    @Transactional
    public void eliminarDisponibilidad(Long id) {
        disponibilidadRepository.deleteById(id);
    }

    @Transactional
    public ReservaPastelero reservarSlot(Long disponibilidadId,
                                         Long productoId,
                                         String productoNombre,
                                         String categoriaNombre,
                                         String clienteNombre,
                                         String clienteTelefono) {

        PasteleroDisponibilidad disponibilidad = disponibilidadRepository.findById(disponibilidadId)
                .orElseThrow(() -> new IllegalArgumentException("Disponibilidad no encontrada"));

        if (!disponibilidad.isDisponible()) {
            throw new IllegalStateException("El horario ya fue reservado");
        }

        ReservaPastelero reserva = new ReservaPastelero();
        reserva.setDisponibilidad(disponibilidad);
        reserva.setProductoId(productoId);
        reserva.setProductoNombre(productoNombre);
        reserva.setCategoriaNombre(categoriaNombre);
        reserva.setFecha(disponibilidad.getFecha());
        reserva.setHora(disponibilidad.getHoraInicio());
        reserva.setClienteNombre(clienteNombre);
        reserva.setClienteTelefono(clienteTelefono);

        disponibilidad.setDisponible(false);
        disponibilidadRepository.save(disponibilidad);

        return reservaRepository.save(reserva);
    }

    @Transactional(readOnly = true)
    public boolean existeReserva(LocalDate fecha, LocalTime hora) {
        return reservaRepository.findFirstByFechaAndHora(fecha, hora).isPresent();
    }
}

