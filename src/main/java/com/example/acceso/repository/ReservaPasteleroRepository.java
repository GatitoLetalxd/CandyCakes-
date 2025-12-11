package com.example.acceso.repository;

import com.example.acceso.model.ReservaPastelero;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Optional;

@Repository
public interface ReservaPasteleroRepository extends JpaRepository<ReservaPastelero, Long> {

    Optional<ReservaPastelero> findFirstByFechaAndHora(LocalDate fecha, LocalTime hora);
}

