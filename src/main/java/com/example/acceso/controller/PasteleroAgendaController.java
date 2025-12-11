package com.example.acceso.controller;

import com.example.acceso.model.PasteleroDisponibilidad;
import com.example.acceso.model.Producto;
import com.example.acceso.model.ReservaPastelero;
import com.example.acceso.service.PasteleroAgendaService;
import com.example.acceso.service.ProductoService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
public class PasteleroAgendaController {

    private final PasteleroAgendaService agendaService;
    private final ProductoService productoService;

    public PasteleroAgendaController(PasteleroAgendaService agendaService,
                                     ProductoService productoService) {
        this.agendaService = agendaService;
        this.productoService = productoService;
    }

    @GetMapping("/api/servicios/disponibilidad")
    public ResponseEntity<?> obtenerDisponibilidad(
            @RequestParam Long productoId,
            @RequestParam(required = false) Integer ventanaDias) {

        Producto producto = productoService.obtenerProductoPorId(productoId)
                .orElse(null);

        if (producto == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Producto no encontrado"));
        }

        String categoriaNombre = producto.getCategoria() != null
                ? producto.getCategoria().getNombre()
                : "";

        boolean esTorta = "tortas".equalsIgnoreCase(categoriaNombre);

        if (esTorta) {
            return ResponseEntity.ok(List.of());
        }

        boolean requiere48h = requiereTiempoPreparacion(producto);

        LocalDate fechaMinima = LocalDate.now();
        if (requiere48h) {
            fechaMinima = fechaMinima.plusDays(2);
        }

        LocalDate fechaMaxima = ventanaDias != null
                ? fechaMinima.plusDays(Math.max(ventanaDias, 1))
                : fechaMinima.plusDays(30);

        final LocalDate fechaMinimaFinal = fechaMinima;

        List<PasteleroDisponibilidad> slots = agendaService
                .listarDisponibilidad(fechaMinima, fechaMaxima)
                .stream()
                .filter(d -> d.getFecha() != null)
                .filter(d -> !d.getFecha().isBefore(fechaMinimaFinal))
                .collect(Collectors.toList());

        return ResponseEntity.ok(slots.stream()
                .map(SlotResponse::fromEntity)
                .collect(Collectors.toList()));
    }

    @PostMapping("/api/servicios/reservar")
    public ResponseEntity<?> reservarServicio(@RequestBody ReservaRequest request) {
        Producto producto = productoService.obtenerProductoPorId(request.productoId())
                .orElse(null);

        if (producto == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Producto no encontrado"));
        }

        String categoriaNombre = producto.getCategoria() != null
                ? producto.getCategoria().getNombre()
                : "";

        if ("tortas".equalsIgnoreCase(categoriaNombre)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Las tortas no requieren programación de servicios"));
        }

        boolean requiere48h = requiereTiempoPreparacion(producto);
        LocalDate fechaMinima = requiere48h ? LocalDate.now().plusDays(2) : LocalDate.now();

        PasteleroDisponibilidad disponibilidad = agendaService
                .listarDisponibilidad(fechaMinima, fechaMinima.plusDays(30))
                .stream()
                .filter(d -> d.getId().equals(request.disponibilidadId()))
                .findFirst()
                .orElse(null);

        if (disponibilidad == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "El horario seleccionado ya no está disponible"));
        }

        ReservaPastelero reserva = agendaService.reservarSlot(
                disponibilidad.getId(),
                producto.getId(),
                producto.getNombre(),
                categoriaNombre,
                request.clienteNombre(),
                request.clienteTelefono()
        );

        return ResponseEntity.ok(Map.of(
                "message", "Reserva registrada",
                "reservaId", reserva.getId()
        ));
    }

    @GetMapping("/admin/api/servicios/disponibilidad")
    public List<SlotResponse> listarSlotsAdmin(
            @RequestParam(required = false) String desde,
            @RequestParam(required = false) String hasta) {

        LocalDate fechaDesde = desde != null ? LocalDate.parse(desde) : LocalDate.now();
        LocalDate fechaHasta = hasta != null ? LocalDate.parse(hasta) : fechaDesde.plusDays(60);

        return agendaService
                .listarDisponibilidadAdmin(fechaDesde, fechaHasta)
                .stream()
                .map(SlotResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @PostMapping("/admin/api/servicios/disponibilidad")
    public ResponseEntity<?> crearDisponibilidad(@RequestBody DisponibilidadRequest request) {
        PasteleroDisponibilidad disponibilidad = new PasteleroDisponibilidad();
        disponibilidad.setFecha(request.fecha());
        disponibilidad.setHoraInicio(request.horaInicio());
        disponibilidad.setHoraFin(request.horaFin());
        disponibilidad.setComentario(request.comentario());
        disponibilidad.setDisponible(true);

        PasteleroDisponibilidad guardada = agendaService.guardarDisponibilidad(disponibilidad);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(SlotResponse.fromEntity(guardada));
    }

    @DeleteMapping("/admin/api/servicios/disponibilidad/{id}")
    public ResponseEntity<?> eliminarDisponibilidad(@PathVariable Long id) {
        agendaService.eliminarDisponibilidad(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/admin/api/servicios/disponibilidad/{id}")
    public ResponseEntity<?> actualizarDisponibilidad(
            @PathVariable Long id,
            @RequestBody ActualizarDisponibilidadRequest request) {

        PasteleroDisponibilidad actualizada = agendaService.actualizarDisponibilidad(
                id,
                request.disponible(),
                request.comentario()
        );

        return ResponseEntity.ok(SlotResponse.fromEntity(actualizada));
    }

    public record DisponibilidadRequest(
            LocalDate fecha,
            java.time.LocalTime horaInicio,
            java.time.LocalTime horaFin,
            String comentario) {
    }

    public record ActualizarDisponibilidadRequest(
            boolean disponible,
            String comentario) {
    }

    private boolean requiereTiempoPreparacion(Producto producto) {
        if (producto.getTipoProducto() == null) {
            return true;
        }
        String tipo = producto.getTipoProducto().toLowerCase();
        return tipo.contains("bocadito") || tipo.contains("cantidad") || tipo.contains("kilo");
    }

    public record SlotResponse(
            Long id,
            LocalDate fecha,
            String horaInicio,
            String horaFin,
            boolean disponible,
            String comentario) {

        static SlotResponse fromEntity(PasteleroDisponibilidad disponibilidad) {
            return new SlotResponse(
                    disponibilidad.getId(),
                    disponibilidad.getFecha(),
                    disponibilidad.getHoraInicio().toString(),
                    disponibilidad.getHoraFin().toString(),
                    disponibilidad.isDisponible(),
                    disponibilidad.getComentario()
            );
        }
    }

    public record ReservaRequest(
            Long disponibilidadId,
            Long productoId,
            String clienteNombre,
            String clienteTelefono) {
    }
}

