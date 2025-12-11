document.addEventListener('DOMContentLoaded', () => {
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    
    // Elementos del DOM
    const carritoVacio = document.getElementById('carritoVacio');
    const formularioVenta = document.getElementById('formularioVenta');
    const productosResumen = document.getElementById('productosResumen');
    const subtotalVenta = document.getElementById('subtotalVenta');
    const envioVenta = document.getElementById('envioVenta');
    const totalVenta = document.getElementById('totalVenta');
    const btnProcesarVenta = document.getElementById('btnProcesarVenta');
    const formVenta = document.getElementById('formVenta');
    const confirmacionModal = new bootstrap.Modal(document.getElementById('confirmacionModal'));
    const toastVenta = new bootstrap.Toast(document.getElementById('toastVenta'));

    /**
     * Inicializa la página de ventas
     */
    function inicializarVentas() {
        if (carrito.length === 0) {
            mostrarCarritoVacio();
        } else {
            mostrarFormularioVenta();
            cargarProductosResumen();
            calcularTotalesVenta();
        }
        
        inicializarEventListeners();
    }

    /**
     * Muestra el mensaje de carrito vacío
     */
    function mostrarCarritoVacio() {
        carritoVacio.style.display = 'block';
        formularioVenta.style.display = 'none';
    }

    /**
     * Muestra el formulario de venta
     */
    function mostrarFormularioVenta() {
        carritoVacio.style.display = 'none';
        formularioVenta.style.display = 'block';
    }

    /**
     * Carga los productos en el resumen
     */
    function cargarProductosResumen() {
        productosResumen.innerHTML = '';
        
        carrito.forEach((producto, index) => {
            const fotoUrl = producto.foto ? `/uploads/productos/${producto.foto}` : '/images/placeholder.png';
            const opcionTexto = obtenerTextoOpcion(producto);
            
            const productoHTML = `
                <div class="producto-resumen-item">
                    <img src="${fotoUrl}" alt="${producto.nombre}" class="producto-resumen-imagen">
                    <div class="producto-resumen-info">
                        <div class="producto-resumen-nombre">${producto.nombre}</div>
                        <div class="producto-resumen-detalle">${opcionTexto}</div>
                    </div>
                    <div class="producto-resumen-cantidad">${producto.cantidad}x</div>
                </div>
            `;
            
            productosResumen.insertAdjacentHTML('beforeend', productoHTML);
        });
    }

    /**
     * Obtiene el texto descriptivo de la opción seleccionada
     */
    function obtenerTextoOpcion(producto) {
        if (producto.tipo === 'torta') {
            switch (producto.opcion) {
                case '3/4':
                    return 'Tamaño: 3/4 kilo';
                case '1/2':
                    return 'Tamaño: 1/2 kilo';
                case '1':
                    return 'Tamaño: 1 kilo';
                default:
                    return 'Tamaño: 1 kilo';
            }
        } else if (producto.tipo === 'bocaditos') {
            switch (producto.opcion) {
                case '50':
                    return 'Cantidad: 50 unidades';
                case '100':
                    return 'Cantidad: 100 unidades';
                case '200':
                    return 'Cantidad: 200 unidades';
                default:
                    return 'Cantidad: 100 unidades';
            }
        } else {
            return 'Producto individual';
        }
    }

    /**
     * Calcula los totales de la venta
     */
    function calcularTotalesVenta() {
        const subtotal = carrito.reduce((total, producto) => {
            return total + (producto.precio * producto.cantidad);
        }, 0);
        
        const envio = subtotal > 50 ? 0 : 5; // Envío gratis para pedidos mayores a S/ 50
        const total = subtotal + envio;
        
        subtotalVenta.textContent = `S/ ${subtotal.toFixed(2)}`;
        envioVenta.textContent = subtotal > 50 ? 'GRATIS' : `S/ ${envio.toFixed(2)}`;
        envioVenta.style.color = subtotal > 50 ? '#28a745' : '#333';
        totalVenta.textContent = `S/ ${total.toFixed(2)}`;
    }

    /**
     * Inicializa los event listeners
     */
    function inicializarEventListeners() {
        // Botón de procesar venta
        btnProcesarVenta.addEventListener('click', procesarVenta);
        
        // Validación en tiempo real del formulario
        formVenta.addEventListener('input', validarFormulario);
    }

    /**
     * Valida el formulario en tiempo real
     */
    function validarFormulario() {
        const clienteNombre = document.getElementById('clienteNombre').value.trim();
        const clienteTelefono = document.getElementById('clienteTelefono').value.trim();
        const metodoPago = document.getElementById('metodoPago').value;
        
        const esValido = clienteNombre && clienteTelefono && metodoPago;
        
        btnProcesarVenta.disabled = !esValido;
        
        if (esValido) {
            btnProcesarVenta.classList.remove('btn-secondary');
            btnProcesarVenta.classList.add('btn-success');
        } else {
            btnProcesarVenta.classList.remove('btn-success');
            btnProcesarVenta.classList.add('btn-secondary');
        }
    }

    /**
     * Procesa la venta
     */
    async function procesarVenta() {
        if (!validarFormularioCompleto()) {
            return;
        }
        
        // Validar monto mínimo de 30 soles
        const subtotal = carrito.reduce((total, producto) => {
            return total + (producto.precio * producto.cantidad);
        }, 0);
        
        if (subtotal < 30) {
            mostrarError('El monto mínimo para realizar un pedido es de S/ 30.00. Por favor, agrega más productos a tu carrito.');
            return;
        }
        
        // Mostrar estado de carga
        btnProcesarVenta.classList.add('loading');
        btnProcesarVenta.disabled = true;
        
        try {
            // Preparar datos de la venta
            const ventaData = {
                clienteNombre: document.getElementById('clienteNombre').value.trim(),
                clienteTelefono: document.getElementById('clienteTelefono').value.trim(),
                clienteEmail: document.getElementById('clienteEmail').value.trim(),
                direccionEntrega: document.getElementById('direccionEntrega').value.trim(),
                metodoPago: document.getElementById('metodoPago').value,
                observaciones: document.getElementById('observaciones').value.trim(),
                costoEnvio: calcularEnvio(),
                carrito: carrito.map(producto => ({
                    id: parseInt(producto.id),
                    nombre: producto.nombre,
                    cantidad: producto.cantidad,
                    precio: producto.precio,
                    opcion: producto.opcion,
                    tipo: producto.tipo
                }))
            };
            
            // Enviar solicitud al servidor
            const response = await fetch('/api/ventas/procesar', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(ventaData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                // Venta exitosa
                mostrarConfirmacionVenta(result.numeroVenta);
                
                // Limpiar carrito
                localStorage.removeItem('carrito');
                
                // Limpiar formulario
                formVenta.reset();
                
            } else {
                // Error en la venta
                mostrarErrorVenta(result.message);
            }
            
        } catch (error) {
            console.error('Error al procesar venta:', error);
            mostrarErrorVenta('Error de conexión. Intenta nuevamente.');
        } finally {
            // Remover estado de carga
            btnProcesarVenta.classList.remove('loading');
            btnProcesarVenta.disabled = false;
        }
    }

    /**
     * Valida que el formulario esté completo
     */
    function validarFormularioCompleto() {
        const clienteNombre = document.getElementById('clienteNombre').value.trim();
        const clienteTelefono = document.getElementById('clienteTelefono').value.trim();
        const metodoPago = document.getElementById('metodoPago').value;
        
        if (!clienteNombre) {
            mostrarError('Por favor ingresa el nombre del cliente.');
            document.getElementById('clienteNombre').focus();
            return false;
        }
        
        if (!clienteTelefono) {
            mostrarError('Por favor ingresa el teléfono del cliente.');
            document.getElementById('clienteTelefono').focus();
            return false;
        }
        
        if (!metodoPago) {
            mostrarError('Por favor selecciona un método de pago.');
            document.getElementById('metodoPago').focus();
            return false;
        }
        
        if (carrito.length === 0) {
            mostrarError('El carrito está vacío.');
            return false;
        }
        
        return true;
    }

    /**
     * Calcula el costo de envío
     */
    function calcularEnvio() {
        const subtotal = carrito.reduce((total, producto) => {
            return total + (producto.precio * producto.cantidad);
        }, 0);
        
        return subtotal > 50 ? 0 : 5;
    }

    /**
     * Muestra la confirmación de venta exitosa
     */
    function mostrarConfirmacionVenta(numeroVenta) {
        document.getElementById('numeroVentaGenerado').textContent = numeroVenta;
        confirmacionModal.show();
    }

    /**
     * Muestra un error de venta
     */
    function mostrarErrorVenta(mensaje) {
        const toastBody = document.querySelector('#toastVenta .toast-body');
        toastBody.textContent = mensaje;
        toastVenta.show();
    }

    /**
     * Muestra un error general
     */
    function mostrarError(mensaje) {
        // Crear un toast temporal para errores de validación
        const toastHTML = `
            <div class="toast-container position-fixed top-0 end-0 p-3">
                <div id="toastError" class="toast" role="alert" aria-live="assertive" aria-atomic="true">
                    <div class="toast-header bg-warning text-dark">
                        <i class="fas fa-exclamation-triangle me-2"></i>
                        <strong class="me-auto">Advertencia</strong>
                        <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
                    </div>
                    <div class="toast-body">
                        ${mensaje}
                    </div>
                </div>
            </div>
        `;
        
        // Remover toast anterior si existe
        const toastAnterior = document.querySelector('.toast-container');
        if (toastAnterior) {
            toastAnterior.remove();
        }
        
        // Agregar nuevo toast
        document.body.insertAdjacentHTML('beforeend', toastHTML);
        
        // Mostrar el toast
        const toastElement = document.getElementById('toastError');
        if (toastElement) {
            const toast = new bootstrap.Toast(toastElement);
            toast.show();
            
            // Remover el toast del DOM después de que se oculte
            toastElement.addEventListener('hidden.bs.toast', () => {
                toastElement.closest('.toast-container').remove();
            });
        }
    }

    // Inicializar la página cuando se carga
    inicializarVentas();
});

/**
 * Función global para actualizar el carrito desde otras páginas
 */
function actualizarCarritoDesdeVentas() {
    // Esta función será llamada desde otras páginas para sincronizar el carrito
    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    
    // Si el carrito está vacío, redirigir al catálogo
    if (carrito.length === 0) {
        window.location.href = '/catalogo';
    }
}
/**
 * Actualiza la vista del carrito después de una venta
 */
function actualizarVistaCarrito() {
    // Limpiar el carrito del localStorage
    localStorage.removeItem('carrito');

    // Actualizar el badge del carrito si existe
    const badgeCarrito = document.getElementById('badgeCarrito');
    if (badgeCarrito) {
        badgeCarrito.textContent = '0';
        badgeCarrito.style.display = 'none';
    }

    // Redirigir al inicio o mostrar mensaje
    setTimeout(() => {
        window.location.href = '/';
    }, 2000);
}
// Llamar a la función de actualización al cargar la página
document.addEventListener('DOMContentLoaded', actualizarCarritoDesdeVentas);
