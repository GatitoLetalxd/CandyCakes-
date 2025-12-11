// Define el paquete al que pertenece la clase.
package com.example.acceso.controller;

// Importaciones de clases necesarias de otros paquetes.
import com.example.acceso.service.CategoriaService;
import com.example.acceso.service.PerfilService;
import com.example.acceso.service.UsuarioService;
import com.example.acceso.service.ProductoService;
import com.example.acceso.service.VentaService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

// @Controller: Marca esta clase como un controlador de Spring MVC, encargado de manejar peticiones web.
@Controller
public class DashboardController {

    // Declara una dependencia final al servicio de usuario. 'final' asegura que se
    // inicialice en el constructor.
    private final UsuarioService usuarioService;
    private final CategoriaService categoriaService;
    private final PerfilService perfilService;
    private final ProductoService productoService;
    private final VentaService ventaService;

    // Constructor para la inyección de dependencias. Spring automáticamente
    // proporcionará una instancia de UsuarioService.
    public DashboardController(UsuarioService usuarioService,
            CategoriaService categoriaService,
            PerfilService perfilService,
            ProductoService productoService,
            VentaService ventaService) {
        this.usuarioService = usuarioService;
        this.categoriaService = categoriaService;
        this.perfilService = perfilService;
        this.productoService = productoService;
        this.ventaService = ventaService;
    }

    // @GetMapping("/"): Asocia este método a las peticiones HTTP GET para la URL
    // raíz ("/").
    // Es la página principal que se muestra después de iniciar sesión.
    @GetMapping("/dashboard")
    public String mostrarDashboard(Model model) {
        // 1. Llama a los métodos de conteo de los servicios.
        long totalUsuarios = usuarioService.contarUsuarios();
        long totalCategorias = categoriaService.contarCategorias();
        long totalProductos = productoService.contarProductos();
        long totalPerfilesActivos = perfilService.listarPerfilesActivos().size();

        // Estadísticas de ventas
        VentaService.VentaEstadisticas stats = ventaService.obtenerEstadisticas();

        // 2. 'model' es un objeto que permite pasar datos desde el controlador a la
        // vista (HTML).
        // Aquí, añadimos los conteos al modelo.
        model.addAttribute("totalUsuarios", totalUsuarios);
        model.addAttribute("totalCategorias", totalCategorias);
        model.addAttribute("totalProductos", totalProductos);
        model.addAttribute("totalPerfilesActivos", totalPerfilesActivos);

        // Ventas
        model.addAttribute("totalVentas", stats.getTotalVentas());
        model.addAttribute("ventasPendientes", stats.getVentasPendientes());
        model.addAttribute("ventasConfirmadas", stats.getVentasConfirmadas());
        model.addAttribute("ventasEntregadas", stats.getVentasEntregadas());
        model.addAttribute("totalIngresos", stats.getTotalIngresos());
        model.addAttribute("ventasDelDia", stats.getVentasDelDia());
        model.addAttribute("ventasDelDiaCount", stats.getVentasDelDia() != null ? stats.getVentasDelDia().size() : 0);

        // 3. Devuelve el nombre de la vista (el archivo HTML) que se debe renderizar.
        // Spring Boot buscará un archivo llamado "index.html" en la carpeta
        // 'src/main/resources/templates'.
        return "index";
    }
}