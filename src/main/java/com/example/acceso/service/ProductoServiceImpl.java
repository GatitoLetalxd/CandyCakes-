package com.example.acceso.service;

import com.example.acceso.model.Producto;
import com.example.acceso.repository.CategoriaRepository;
import com.example.acceso.repository.ProductoRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile; // Necesario
import org.springframework.data.domain.Sort;
import java.io.IOException; // Necesario
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.Optional;
import java.util.UUID; // Necesario

@Service
public class ProductoServiceImpl implements ProductoService {

    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;

    @Value("${file.upload-dir}") // Inyecta la ruta configurada en application.properties
    private String uploadDir;

    public ProductoServiceImpl(ProductoRepository productoRepository, CategoriaRepository categoriaRepository) {
        this.productoRepository = productoRepository;
        this.categoriaRepository = categoriaRepository;
    }

// ... dentro de la clase ProductoServiceImpl

    // ==========================================================
// MÉTODO DE CATÁLOGO (FILTRO Y ORDEN) - CORREGIDO
// ==========================================================
    @Override
    @Transactional(readOnly = true)
    public Page<Producto> getCatalogoProductos(String categoria, String orden, Pageable pageableSinOrden) {

        System.out.println("🔍 CATÁLOGO: Filtro por categoría: '" + categoria + "'");
        System.out.println("🔍 CATÁLOGO: Orden: '" + orden + "'");
        System.out.println("🔍 CATÁLOGO: Tamaño de página: " + pageableSinOrden.getPageSize());

        // 1. Determinar el criterio de ordenamiento (Sort)
        Sort sort = Sort.unsorted(); // Inicializa el Sort

        // Si ya trae un orden de paginación por defecto, lo usamos como base
        if (pageableSinOrden.getSort().isSorted()) {
            sort = pageableSinOrden.getSort();
        }

        // 2. Aplicar el orden de catálogo (prevalece sobre el orden por defecto)
        if ("precio-asc".equals(orden)) {
            sort = Sort.by(Sort.Direction.ASC, "precio");
        } else if ("precio-desc".equals(orden)) {
            sort = Sort.by(Sort.Direction.DESC, "precio");
        } else if ("defecto".equals(orden) || orden == null || orden.isEmpty()) {
            // Si es 'defecto', aplica un orden por nombre ascendente (o el que prefieras)
            sort = Sort.by(Sort.Direction.ASC, "nombre");
        }

        // 3. CRÍTICO: Crear un nuevo Pageable usando PageRequest.of()
        // Obtenemos el número de página y el tamaño del objeto Pageable original.
        Pageable pageableConOrden = org.springframework.data.domain.PageRequest.of(
                pageableSinOrden.getPageNumber(),
                pageableSinOrden.getPageSize(),
                sort // Aplicamos el Sort que acabamos de construir
        );

        // 4. Llamar al Repositorio para filtrar
        Page<Producto> resultado = productoRepository.findAllFiltered(
                null,
                categoria,
                pageableConOrden
        );
        
        System.out.println("📊 CATÁLOGO: Productos encontrados: " + resultado.getContent().size());
        System.out.println("📊 CATÁLOGO: Total de productos: " + resultado.getTotalElements());
        System.out.println("📊 CATÁLOGO: Páginas totales: " + resultado.getTotalPages());
        
        return resultado;
    }
    @Override
    @Transactional(readOnly = true)
    public Page<Producto> listarProductos(String searchTerm, Pageable pageable) {
        // Usa el método filtrado, pero sin filtro de categoría
        return productoRepository.findAllFiltered(searchTerm, null, pageable);
    }

    @Override
@Transactional
public Producto guardarProducto(Producto productoData, MultipartFile fotoFile) throws ValidationException, IOException {
    
    System.out.println("🚀 INICIANDO guardarProducto");
    System.out.println("📝 Datos del producto: " + productoData);
    System.out.println("📸 Archivo de foto: " + (fotoFile != null ? fotoFile.getOriginalFilename() : "null"));
    
    // Validaciones básicas
    if (productoData.getNombre() == null || productoData.getNombre().trim().isEmpty()) {
        throw new ValidationException(Map.of("nombre", "El nombre del producto es obligatorio."));
    }
    
    if (productoData.getPrecio() == null || productoData.getPrecio().compareTo(BigDecimal.ZERO) <= 0) {
        throw new ValidationException(Map.of("precio", "El precio debe ser mayor a 0."));
    }
    
    if (productoData.getStock() < 0) {
        throw new ValidationException(Map.of("stock", "El stock no puede ser negativo."));
    }
    
    if (productoData.getCategoria() == null) {
        throw new ValidationException(Map.of("categoria", "La categoría es obligatoria."));
    }
    
    Producto productoParaGuardar;
    if (productoData.getId() != null) { // Actualización
        productoParaGuardar = productoRepository.findById(productoData.getId())
                .orElseThrow(() -> new RuntimeException("Producto no encontrado para actualizar"));
        
        System.out.println("🔍 Producto encontrado para actualizar: " + productoParaGuardar.getNombre());
    } else { // Creación
        productoParaGuardar = new Producto();
        productoParaGuardar.setEstado(1);
        System.out.println("🆕 Creando nuevo producto");
    }

    // Gestión de foto...
    if (fotoFile != null && !fotoFile.isEmpty()) {
        // Si hay una foto nueva, eliminar la anterior (si existe)
        if (productoParaGuardar.getFoto() != null && !productoParaGuardar.getFoto().isEmpty()) {
            eliminarFoto(productoParaGuardar.getFoto());
        }
        
        // Guardar la nueva foto
        String nombreFoto = guardarFoto(fotoFile);
        productoParaGuardar.setFoto(nombreFoto);
        System.out.println("📸 Foto guardada: " + nombreFoto);
    }
    
    // Mapear campos
    productoParaGuardar.setNombre(productoData.getNombre());
    productoParaGuardar.setDescripcion(productoData.getDescripcion());
    productoParaGuardar.setPrecio(productoData.getPrecio());
    productoParaGuardar.setStock(productoData.getStock());
    productoParaGuardar.setStockMinimo(productoData.getStockMinimo());
    productoParaGuardar.setCategoria(productoData.getCategoria());

    System.out.println("🔍 Guardando producto - Stock: " + productoParaGuardar.getStock());
    System.out.println("🔍 Categoría: " + (productoParaGuardar.getCategoria() != null ? productoParaGuardar.getCategoria().getNombre() : "null"));
    
    try {
        Producto resultado = productoRepository.save(productoParaGuardar);
        System.out.println("✅ Producto guardado exitosamente - ID: " + resultado.getId() + ", Stock: " + resultado.getStock() + ", Foto: " + resultado.getFoto());
        return resultado;
    } catch (Exception e) {
        System.err.println("❌ ERROR al guardar producto: " + e.getMessage());
        e.printStackTrace();
        throw new RuntimeException("Error al guardar el producto en la base de datos: " + e.getMessage(), e);
    }
}
    @Override
    @Transactional(readOnly = true)
    public Optional<Producto> obtenerProductoPorId(Long id) {
        return productoRepository.findByIdWithCategoria(id);
    }

    @Override
    @Transactional
    public void eliminarProducto(Long id) {
        productoRepository.findById(id).ifPresent(producto -> {
            eliminarFoto(producto.getFoto()); //  Eliminar la foto física al borrar
            producto.setFoto(null); // Opcional: limpiar la referencia
            producto.setEstado(2); // Borrado lógico
            productoRepository.save(producto);
        });
    }

    @Override
    @Transactional
    public Optional<Producto> cambiarEstadoProducto(Long id) {
        return productoRepository.findById(id).map(producto -> {
            producto.setEstado(producto.getEstado() == 1 ? 0 : 1);
            return productoRepository.save(producto);
        });
    }

    @Override
    @Transactional(readOnly = true)
    public long contarProductos() {
        return productoRepository.countByEstado(1); // No contar eliminados
    }

    // --- MÉTODOS PRIVADOS PARA MANEJO DE ARCHIVOS (Adaptados de TrabajadorService) ---

    /**
     * Guarda el archivo de imagen en el servidor.
     * @param fotoFile Archivo de imagen a guardar.
     * @return El nombre único del archivo guardado.
     * @throws IOException Si ocurre un error durante la escritura del archivo.
     */
    private String guardarFoto(MultipartFile fotoFile) throws IOException {
        // Obtener la extensión del archivo
        String extension = "";
        if (fotoFile.getOriginalFilename().lastIndexOf(".") > 0) {
            extension = fotoFile.getOriginalFilename().substring(fotoFile.getOriginalFilename().lastIndexOf("."));
        }

        // Genera un nombre de archivo único para evitar colisiones
        String nombreUnico = UUID.randomUUID().toString() + extension;

        // Construye la ruta completa (ej: fotos-productos/nombre_unico.jpg)
        // Paths.get(String... first, String... more) es la forma correcta de construir rutas
        Path rutaCompleta = Paths.get(uploadDir, nombreUnico);

        // Crea el directorio si no existe
        Files.createDirectories(rutaCompleta.getParent());

        // Escribe el archivo en el disco
        Files.write(rutaCompleta, fotoFile.getBytes());
        return nombreUnico;
    }

    /**
     * Elimina un archivo de foto del sistema de archivos.
     * @param nombreFoto El nombre único del archivo de foto a eliminar.
     */
    private void eliminarFoto(String nombreFoto) {
        if (nombreFoto == null || nombreFoto.isEmpty()) {
            return;
        }
        try {
            // Construye la ruta completa usando el nombre guardado en la DB
            Path rutaFoto = Paths.get(uploadDir, nombreFoto);
            Files.deleteIfExists(rutaFoto);
        } catch (IOException e) {
            // Maneja la excepción, por ejemplo, registrándola.
            System.err.println("Error al eliminar la foto: " + nombreFoto + " - " + e.getMessage());
        }
    }
}