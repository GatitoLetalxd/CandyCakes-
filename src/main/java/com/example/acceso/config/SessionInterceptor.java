package com.example.acceso.config;

import com.example.acceso.model.Opcion;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Component;
import org.springframework.lang.NonNull;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.List;

// @Component: Marca esta clase como un componente de Spring. Esto permite que Spring
// la detecte automáticamente y la gestione, por ejemplo, para poder inyectarla en WebConfig.
@Component
public class SessionInterceptor implements HandlerInterceptor {

    // preHandle: Este método se ejecuta ANTES de que el controlador maneje una
    // petición.
    // Es el lugar perfecto para realizar validaciones, como comprobar si el usuario
    // ha iniciado sesión.
    @Override
    public boolean preHandle(@NonNull HttpServletRequest request, @NonNull HttpServletResponse response,
            @NonNull Object handler)
            throws Exception {
        // request.getSession(false): Obtiene la sesión actual si existe. El 'false' es
        // importante
        // porque evita que se cree una nueva sesión si el usuario no tiene una.
        HttpSession session = request.getSession(false); // No crea una nueva sesión si no existe

        // 1. Comprobar si el usuario ha iniciado sesión.
        if (session == null || session.getAttribute("usuarioLogueado") == null) {
            // Si el usuario no ha iniciado sesión, lo redirige a la página de login.
            response.sendRedirect("/login");
            // Devuelve 'false' para detener el procesamiento de la petición. El controlador
            // correspondiente a la URL solicitada no se ejecutará.
            return false; // Detiene la ejecución de la petición
        }

        // 2. Comprobar si el usuario tiene permiso para acceder a la ruta solicitada.
        String requestURI = request.getRequestURI();

        // La ruta raíz ("/") siempre debe ser accesible para usuarios logueados.
        if ("/".equals(requestURI)) {
            return true;
        }

        // Obtener las opciones del menú de la sesión.
        @SuppressWarnings("unchecked")
        List<Opcion> menuOpciones = (List<Opcion>) session.getAttribute("menuOpciones");

        // Verificar si el usuario tiene la opción correspondiente a la URI solicitada.
        boolean tienePermiso = menuOpciones != null && menuOpciones.stream()
                .anyMatch(opcion -> requestURI.startsWith(opcion.getRuta()));

        if (!tienePermiso) {
            response.sendRedirect("/error-acceso-denegado"); // O redirigir a una página de error 403.
            return false;
        }
        // Si la sesión y el atributo existen, devuelve 'true' para permitir que la
        // petición continúe
        // hacia el controlador.
        return true; // Continúa con la ejecución
    }
}