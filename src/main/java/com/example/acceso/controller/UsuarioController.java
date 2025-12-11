package com.example.acceso.controller;

import com.example.acceso.model.Perfil;

import com.example.acceso.model.Usuario;
import com.example.acceso.service.PerfilService;
import com.example.acceso.service.UsuarioService;
import com.example.acceso.service.ValidationException;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;

import java.util.List;

// @Controller: Indica que esta clase es un controlador web.
// @RequestMapping("/usuarios"): Todas las rutas de este controlador empezarán con "/usuarios".
@Controller
@RequestMapping("/usuarios")
public class UsuarioController {
    // Inyección del servicio de usuario.
    private final UsuarioService usuarioService;
    private final PerfilService perfilService;

    public UsuarioController(UsuarioService usuarioService, PerfilService perfilService) {
        this.usuarioService = usuarioService;
        this.perfilService = perfilService;
    }

    // GET /usuarios/listar: Muestra la página HTML principal de gestión de
    // usuarios.
    @GetMapping("/listar")
    public String listarUsuarios(Model model) {
        // Aunque el listado se hace por API, este método prepara el modelo inicial
        // para el formulario de creación.
        // La carga de la lista de usuarios se ha eliminado para evitar una consulta
        // inútil.
        model.addAttribute("formUsuario", new Usuario());
        return "usuarios";
    }

    // GET /usuarios/api/listar: Endpoint de la API que devuelve la lista de
    // usuarios en formato JSON.
    // @ResponseBody: Indica que el valor de retorno del método debe ser el cuerpo
    // de la respuesta, no el nombre de una vista.
    @GetMapping("/api/listar")
    @ResponseBody
    public ResponseEntity<List<Usuario>> listarUsuariosApi() {
        List<Usuario> usuarios = usuarioService.listarUsuarios();
        return ResponseEntity.ok(usuarios);
    }

    // GET /usuarios/api/perfiles: Endpoint para obtener la lista de perfiles
    // activos.
    @GetMapping("/api/perfiles")
    @ResponseBody
    public ResponseEntity<List<Perfil>> listarPerfilesActivosApi() {
        List<Perfil> perfiles = perfilService.listarPerfilesActivos();
        return ResponseEntity.ok(perfiles);
    }

    // POST /usuarios/api/guardar: Endpoint para crear o actualizar un usuario.
    // @RequestBody: Convierte el cuerpo JSON de la petición en un objeto Usuario.
    // @Valid: Activa las validaciones definidas en el modelo Usuario (ej.
    // @NotBlank).
    @PostMapping(value = "/api/guardar")
    @ResponseBody
    public ResponseEntity<Usuario> guardarUsuario(@RequestBody Usuario usuario) throws ValidationException {
        // Llama al servicio para guardar el usuario. La validación es manejada por el
        // servicio
        // y las excepciones por GlobalExceptionHandler.
        Usuario usuarioGuardado = usuarioService.guardarUsuario(usuario);
        return ResponseEntity.ok(usuarioGuardado);
    }

    @GetMapping("/api/{id}")
    // GET /usuarios/api/{id}: Devuelve los datos de un único usuario por su ID.
    // @PathVariable: Extrae el valor del ID de la URL.
    @ResponseBody
    public ResponseEntity<Usuario> obtenerUsuario(@PathVariable Long id) {
        return usuarioService.obtenerUsuarioPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // DELETE /usuarios/api/eliminar/{id}: Realiza el borrado lógico de un usuario.
    @DeleteMapping("/api/eliminar/{id}")
    @ResponseBody
    public ResponseEntity<Void> eliminarUsuario(@PathVariable Long id) {
        usuarioService.eliminarUsuario(id);
        return ResponseEntity.ok().build();
    }

    // POST /usuarios/api/cambiar-estado/{id}: Activa o desactiva un usuario.
    @PostMapping("/api/cambiar-estado/{id}")
    @ResponseBody
    public ResponseEntity<Void> cambiarEstadoUsuario(@PathVariable Long id) {
        // Llama al servicio para cambiar el estado.
        return usuarioService.cambiarEstadoUsuario(id)
                .<ResponseEntity<Void>>map(usuario -> ResponseEntity.ok().build())
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }
}