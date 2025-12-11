package com.example.acceso.repository;

import com.example.acceso.model.PasteleroDisponibilidad;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface PasteleroDisponibilidadRepository extends JpaRepository<PasteleroDisponibilidad, Long> {

    List<PasteleroDisponibilidad> findByFechaGreaterThanEqualAndDisponibleTrueOrderByFechaAscHoraInicioAsc(LocalDate fecha);

    List<PasteleroDisponibilidad> findByFechaBetweenAndDisponibleTrueOrderByFechaAscHoraInicioAsc(LocalDate desde, LocalDate hasta);

    List<PasteleroDisponibilidad> findByFechaBetweenOrderByFechaAscHoraInicioAsc(LocalDate desde, LocalDate hasta);

    @Query("select d from PasteleroDisponibilidad d where d.disponible = true and d.fecha = :fecha and d.horaInicio <= :hora and d.horaFin > :hora")
    List<PasteleroDisponibilidad> findDisponiblesEnHora(LocalDate fecha, LocalTime hora);
}

