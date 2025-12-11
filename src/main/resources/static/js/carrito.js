document.addEventListener('DOMContentLoaded', () => {
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];

    // Elementos del DOM (pueden ser null si estamos en otra página)
    const carritoVacio = document.getElementById('carritoVacio');
    const carritoConProductos = document.getElementById('carritoConProductos');
    const listaProductosCarrito = document.getElementById('listaProductosCarrito');
    const contadorCarrito = document.getElementById('contadorCarrito');
    const subtotalElement = document.getElementById('subtotal');
    const envioElement = document.getElementById('envio');
    const totalElement = document.getElementById('total');
    const btnProcederPago = document.getElementById('btnProcederPago');

    // Verificar si estamos en la página del carrito
    const esPaginaCarrito = carritoVacio !== null && carritoConProductos !== null;

    /**
     * Inicializa la página del carrito
     */
    function inicializarCarrito() {
        actualizarContadorCarrito();
        // Solo mostrar el carrito si estamos en la página del carrito
        if (esPaginaCarrito) {
            mostrarCarrito();
            inicializarEventListeners();
        }
    }

    /**
     * Muestra el contenido del carrito (vacío o con productos)
     */
    function mostrarCarrito() {
        // Verificar que los elementos existan antes de usarlos
        if (!carritoVacio || !carritoConProductos) {
            return;
        }
        
        if (carrito.length === 0) {
            carritoVacio.style.display = 'block';
            carritoConProductos.style.display = 'none';
        } else {
            carritoVacio.style.display = 'none';
            carritoConProductos.style.display = 'block';
            renderizarProductosCarrito();
            calcularTotales();
        }
    }

    /**
     * Renderiza todos los productos del carrito
     */
    function renderizarProductosCarrito() {
        if (!listaProductosCarrito) {
            return;
        }
        
        listaProductosCarrito.innerHTML = '';

        carrito.forEach((producto, index) => {
            const productoHTML = crearHTMLProductoCarrito(producto, index);
            listaProductosCarrito.insertAdjacentHTML('beforeend', productoHTML);
        });

        // Agregar event listeners a los botones de cantidad y eliminación
        agregarEventListenersProductos();
    }

    /**
     * Crea el HTML para un producto del carrito
     */
    function crearHTMLProductoCarrito(producto, index) {
        const fotoUrl = producto.foto ? `/uploads/productos/${producto.foto}` : '/images/placeholder.png';
        const opcionTexto = obtenerTextoOpcion(producto);

        return `
            <div class="producto-carrito-item" data-index="${index}">
                <img src="${fotoUrl}" alt="${producto.nombre}" class="producto-carrito-imagen">
                
                <div class="producto-carrito-info">
                    <div class="producto-carrito-nombre">${producto.nombre}</div>
                    <div class="producto-carrito-detalle">
                        ${opcionTexto}
                    </div>
                    <div class="producto-carrito-detalle">
                        Precio total: <span class="producto-carrito-precio">S/ ${(producto.precio * producto.cantidad).toFixed(2)}</span>
                    </div>
                </div>
                
                <div class="producto-carrito-cantidad">
                    <button class="cantidad-btn" data-action="decrementar" data-index="${index}" ${producto.cantidad <= 1 ? 'disabled' : ''}>
                        <i class="fas fa-minus"></i>
                    </button>
                    <input type="number" class="cantidad-input" value="${producto.cantidad}" min="1" data-index="${index}">
                    <button class="cantidad-btn" data-action="incrementar" data-index="${index}">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                
                <button class="producto-carrito-eliminar" data-index="${index}" title="Eliminar producto">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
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
     * Agrega event listeners a los elementos de productos
     */
    function agregarEventListenersProductos() {
        // Botones de incrementar/decrementar cantidad
        document.querySelectorAll('.cantidad-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.target.closest('.cantidad-btn').getAttribute('data-action');
                const index = parseInt(e.target.closest('.cantidad-btn').getAttribute('data-index'));

                if (action === 'incrementar') {
                    incrementarCantidad(index);
                } else if (action === 'decrementar') {
                    decrementarCantidad(index);
                }
            });
        });

        // Inputs de cantidad
        document.querySelectorAll('.cantidad-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const index = parseInt(e.target.getAttribute('data-index'));
                const nuevaCantidad = parseInt(e.target.value);

                if (nuevaCantidad > 0) {
                    actualizarCantidad(index, nuevaCantidad);
                } else {
                    e.target.value = carrito[index].cantidad;
                }
            });
        });

        // Botones de eliminar
        document.querySelectorAll('.producto-carrito-eliminar').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.target.closest('.producto-carrito-eliminar').getAttribute('data-index'));
                eliminarProducto(index);
            });
        });
    }

    /**
     * Incrementa la cantidad de un producto
     */
    function incrementarCantidad(index) {
        if (index >= 0 && index < carrito.length) {
            carrito[index].cantidad += 1;
            guardarCarrito();
            mostrarCarrito();
        }
    }

    /**
     * Decrementa la cantidad de un producto
     */
    function decrementarCantidad(index) {
        if (index >= 0 && index < carrito.length) {
            if (carrito[index].cantidad > 1) {
                carrito[index].cantidad -= 1;
                guardarCarrito();
                mostrarCarrito();
            }
        }
    }

    /**
     * Actualiza la cantidad de un producto
     */
    function actualizarCantidad(index, nuevaCantidad) {
        if (index >= 0 && index < carrito.length && nuevaCantidad > 0) {
            carrito[index].cantidad = nuevaCantidad;
            guardarCarrito();
            mostrarCarrito();
        }
    }

    /**
     * Elimina un producto del carrito
     */
    function eliminarProducto(index) {
        if (index >= 0 && index < carrito.length) {
            const producto = carrito[index];

            // Mostrar confirmación
            if (confirm(`¿Estás seguro de que quieres eliminar "${producto.nombre}" de tu carrito?`)) {
                carrito.splice(index, 1);
                guardarCarrito();
                mostrarCarrito();
                actualizarContadorCarrito();

                // Mostrar notificación
                mostrarNotificacionEliminacion(producto.nombre);
            }
        }
    }

    /**
     * Calcula y actualiza los totales del carrito
     */
    function calcularTotales() {
        // Verificar que los elementos existan antes de usarlos
        if (!subtotalElement || !envioElement || !totalElement) {
            return;
        }
        
        const subtotal = carrito.reduce((total, producto) => {
            return total + (producto.precio * producto.cantidad);
        }, 0);

        const envio = subtotal > 50 ? 0 : 5; // Envío gratis para pedidos mayores a S/ 50
        const total = subtotal + envio;

        subtotalElement.textContent = `S/ ${subtotal.toFixed(2)}`;
        envioElement.textContent = subtotal > 50 ? 'GRATIS' : `S/ ${envio.toFixed(2)}`;
        envioElement.style.color = subtotal > 50 ? '#28a745' : '#333';
        totalElement.textContent = `S/ ${total.toFixed(2)}`;

        // Actualizar contador del carrito
        actualizarContadorCarrito();
    }

    /**
     * Actualiza el contador del carrito en la navbar
     */
    function actualizarContadorCarrito() {
        const totalItems = carrito.reduce((total, producto) => total + producto.cantidad, 0);
        if (contadorCarrito) {
            contadorCarrito.textContent = totalItems;
        }
    }

    /**
     * Guarda el carrito en localStorage
     */
    function guardarCarrito() {
        localStorage.setItem('carrito', JSON.stringify(carrito));
    }

    /**
     * Muestra una notificación de eliminación
     */
    function mostrarNotificacionEliminacion(nombreProducto) {
        // Crear toast dinámico
        const toastHTML = `
            <div class="toast-container position-fixed bottom-0 end-0 p-3">
                <div id="toastEliminacion" class="toast" role="alert" aria-live="assertive" aria-atomic="true">
                    <div class="toast-header bg-danger text-white">
                        <i class="fas fa-trash me-2"></i>
                        <strong class="me-auto">Producto Eliminado</strong>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast" aria-label="Close"></button>
                    </div>
                    <div class="toast-body">
                        "${nombreProducto}" ha sido eliminado de tu carrito.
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
        const toastElement = document.getElementById('toastEliminacion');
        if (toastElement) {
            const toast = new bootstrap.Toast(toastElement);
            toast.show();

            // Remover el toast del DOM después de que se oculte
            toastElement.addEventListener('hidden.bs.toast', () => {
                toastElement.closest('.toast-container').remove();
            });
        }
    }

    /**
     * Inicializa los event listeners principales
     */
    function inicializarEventListeners() {
        // Botón de proceder al pago
        if (btnProcederPago) {
            btnProcederPago.addEventListener('click', () => {
                if (carrito.length === 0) {
                    alert('Tu carrito está vacío. Agrega algunos productos antes de proceder al pago.');
                    return;
                }

                // Mostrar modal de checkout en lugar de redirigir
                mostrarModalCheckout();
            });
        }

        // Botón de limpiar carrito
        const btnLimpiarCarrito = document.getElementById('btnLimpiarCarrito');
        if (btnLimpiarCarrito) {
            btnLimpiarCarrito.addEventListener('click', () => {
                if (confirm('¿Estás seguro de que quieres limpiar el carrito? Esta acción no se puede deshacer.')) {
                    limpiarCarritoYRecargar();
                }
            });
        }
    }

    /**
     * Muestra el modal de checkout con formulario de datos del cliente
     */
    function mostrarModalCheckout() {
        // Crear el modal si no existe
        if (!document.getElementById('modalCheckout')) {
            crearModalCheckout();
        }

        // Mostrar el modal
        const modal = new bootstrap.Modal(document.getElementById('modalCheckout'));
        modal.show();

        // Cargar productos disponibles para el filtro
        cargarProductosDisponibles();
    }

    /**
     * Crea el modal de checkout con formulario y filtro de productos
     */
    function crearModalCheckout() {
        const modalHTML = `
            <div class="modal fade" id="modalCheckout" tabindex="-1" aria-labelledby="modalCheckoutLabel" aria-hidden="true">
                <div class="modal-dialog modal-xl">
                    <div class="modal-content">
                        <div class="modal-header bg-success text-white">
                            <h5 class="modal-title" id="modalCheckoutLabel">
                                <i class="fas fa-shopping-cart me-2"></i>
                                Finalizar Compra
                            </h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <!-- Formulario de datos del cliente -->
                                <div class="col-lg-6">
                                    <div class="card h-100">
                                        <div class="card-header">
                                            <h6 class="mb-0">
                                                <i class="fas fa-user me-2"></i>
                                                Datos del Cliente
                                            </h6>
                                        </div>
                                        <div class="card-body">
                                            <form id="formularioCliente">
                                                <div class="mb-3">
                                                    <label for="clienteDni" class="form-label">DNI *</label>
                                                    <div class="input-group">
                                                        <input type="text" class="form-control" id="clienteDni" maxlength="8" placeholder="8 dígitos" required>
                                                        <button class="btn btn-outline-primary" type="button" id="btnConsultarReniec">
                                                            <i class="fas fa-search"></i>
                                                        </button>
                                                    </div>
                                                    <div class="form-text" id="ayudaDni">Usa el botón para consultar RENIEC y autocompletar el nombre.</div>
                                                </div>
                                                <div class="mb-3">
                                                    <label for="clienteNombre" class="form-label">Nombre Completo *</label>
                                                    <input type="text" class="form-control" id="clienteNombre" required>
                                                </div>
                                                <div class="mb-3">
                                                    <label for="clienteTelefono" class="form-label">Teléfono *</label>
                                                    <input type="tel" class="form-control" id="clienteTelefono" required>
                                                </div>
                                                <div class="mb-3">
                                                    <label for="clienteEmail" class="form-label">Email</label>
                                                    <input type="email" class="form-control" id="clienteEmail">
                                                </div>
                                                <div class="mb-3">
                                                    <label for="direccionEntrega" class="form-label">Dirección de Entrega</label>
                                                    <textarea class="form-control" id="direccionEntrega" rows="3"></textarea>
                                                </div>
                                                <div class="mb-3">
                                                    <label for="observaciones" class="form-label">Observaciones</label>
                                                    <textarea class="form-control" id="observaciones" rows="2" placeholder="Instrucciones especiales, alergias, etc."></textarea>
                                                </div>
                                            </form>
                                        </div>
                                    </div>
                                </div>
                                
                                <!-- Filtro de productos y resumen -->
                                <div class="col-lg-6">
                                    <div class="card h-100">
                                        <div class="card-header">
                                            <h6 class="mb-0">
                                                <i class="fas fa-plus-circle me-2"></i>
                                                Agregar Más Productos
                                            </h6>
                                        </div>
                                        <div class="card-body">
                                            <!-- Filtro de productos -->
                                            <div class="mb-3">
                                                <input type="text" class="form-control" id="filtroProductos" placeholder="Buscar productos...">
                                            </div>
                                            
                                            <!-- Lista de productos disponibles -->
                                            <div id="listaProductosDisponibles" class="mb-3" style="max-height: 300px; overflow-y: auto;">
                                                <!-- Los productos se cargarán aquí -->
                                            </div>
                                            
                                            <!-- Resumen del carrito actual -->
                                            <div class="border-top pt-3">
                                                <h6>Resumen del Pedido</h6>
                                                <div id="resumenCarritoModal">
                                                    <!-- El resumen se cargará aquí -->
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
                            <button type="button" class="btn btn-success" id="btnEnviarWhatsApp">
                                <i class="fab fa-whatsapp me-2"></i>
                                Enviar a WhatsApp
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Agregar event listeners
        document.getElementById('filtroProductos').addEventListener('input', filtrarProductos);
        document.getElementById('btnEnviarWhatsApp').addEventListener('click', enviarAWhatsApp);

        // Eventos RENIEC
        const dniInput = document.getElementById('clienteDni');
        const btnReniec = document.getElementById('btnConsultarReniec');
        if (dniInput && btnReniec) {
            btnReniec.addEventListener('click', consultarReniecYAutocompletar);
            dniInput.addEventListener('blur', () => {
                if (dniInput.value.trim().length === 8) consultarReniecYAutocompletar();
            });
            dniInput.addEventListener('input', () => {
                // Solo permitir números
                dniInput.value = dniInput.value.replace(/\D/g, '').slice(0, 8);
            });
        }
    }

    /**
     * Consulta RENIEC y autocompleta el nombre del cliente
     */
    async function consultarReniecYAutocompletar() {
        const dniInput = document.getElementById('clienteDni');
        const nombreInput = document.getElementById('clienteNombre');
        const ayudaDni = document.getElementById('ayudaDni');

        const dni = (dniInput?.value || '').trim();
        if (!dni || dni.length !== 8) {
            alert('Ingrese un DNI válido de 8 dígitos');
            return;
        }

        try {
            nombreInput.value = 'Consultando...';
            nombreInput.disabled = true;
            ayudaDni.textContent = 'Consultando RENIEC...';

            const resp = await fetch(`/api/public/reniec/consultar-dni?dni=${dni}`);
            const result = await resp.json();

            if (result.success && result.data) {
                const datos = result.data;
                const nombreCompleto = `${datos.nombreCompleto || ''} ${datos.apellidosCompletos || ''}`.trim();
                nombreInput.value = nombreCompleto || '';
                ayudaDni.textContent = 'Datos obtenidos de RENIEC.';
            } else {
                nombreInput.value = '';
                ayudaDni.textContent = result.message || 'No se encontraron datos para el DNI indicado.';
                alert(result.message || 'No se encontraron datos para el DNI indicado');
            }
        } catch (e) {
            console.error('Error al consultar RENIEC:', e);
            alert('No se pudo consultar RENIEC');
        } finally {
            nombreInput.disabled = false;
        }
    }

    /**
     * Carga los productos disponibles para el filtro
     */
    async function cargarProductosDisponibles() {
        try {
            const response = await fetch('/api/public/productos?size=50');
            if (!response.ok) {
                throw new Error('No se pudieron cargar los productos');
            }

            const productosPage = await response.json();
            const productos = productosPage.content;

            mostrarProductosDisponibles(productos);
            actualizarResumenCarritoModal();
        } catch (error) {
            console.error('Error al cargar productos:', error);
            document.getElementById('listaProductosDisponibles').innerHTML =
                '<p class="text-muted">Error al cargar productos</p>';
        }
    }

    /**
     * Muestra los productos disponibles en el modal
     */
    function mostrarProductosDisponibles(productos) {
        const container = document.getElementById('listaProductosDisponibles');
        container.innerHTML = '';

        if (productos.length === 0) {
            container.innerHTML = '<p class="text-muted">No hay productos disponibles</p>';
            return;
        }

        productos.forEach(producto => {
            const fotoUrl = producto.foto ? `/uploads/productos/${producto.foto}` : '/images/placeholder.png';
            const productoHTML = `
                <div class="d-flex align-items-center mb-2 p-2 border rounded producto-disponible" data-producto-id="${producto.id}">
                    <img src="${fotoUrl}" alt="${producto.nombre}" class="me-3" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;">
                    <div class="flex-grow-1">
                        <h6 class="mb-1">${producto.nombre}</h6>
                        <small class="text-muted">S/ ${producto.precio.toFixed(2)}</small>
                    </div>
                    <button class="btn btn-sm btn-outline-primary" onclick="agregarProductoAlCarrito(${producto.id}, '${producto.nombre}', ${producto.precio})">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            `;
            container.insertAdjacentHTML('beforeend', productoHTML);
        });
    }

    /**
     * Filtra los productos por nombre
     */
    function filtrarProductos() {
        const filtro = document.getElementById('filtroProductos').value.toLowerCase();
        const productos = document.querySelectorAll('.producto-disponible');

        productos.forEach(producto => {
            const nombre = producto.querySelector('h6').textContent.toLowerCase();
            if (nombre.includes(filtro)) {
                producto.style.display = 'flex';
            } else {
                producto.style.display = 'none';
            }
        });
    }

    /**
     * Agrega un producto al carrito desde el modal
     */
    window.agregarProductoAlCarrito = function (id, nombre, precio) {
        // Verificar si el producto ya está en el carrito
        const productoExistente = carrito.find(p => p.id === id);

        if (productoExistente) {
            productoExistente.cantidad += 1;
        } else {
            carrito.push({
                id: id,
                nombre: nombre,
                precio: precio,
                cantidad: 1,
                opcion: '',
                tipo: ''
            });
        }

        // Actualizar localStorage
        localStorage.setItem('carrito', JSON.stringify(carrito));

        // Actualizar la vista del carrito
        // Actualizar la vista del carrito
        guardarCarrito();
        mostrarCarrito();
        actualizarContadorCarrito();
        actualizarResumenCarritoModal();

        // Mostrar notificación
        mostrarNotificacionAgregado(nombre);
    };

    /**
     * Actualiza el resumen del carrito en el modal
     */
    function actualizarResumenCarritoModal() {
        const resumen = document.getElementById('resumenCarritoModal');
        let total = 0;

        let html = '';
        carrito.forEach(producto => {
            const subtotal = producto.precio * producto.cantidad;
            total += subtotal;
            html += `
                <div class="d-flex justify-content-between align-items-center mb-1">
                    <small>${producto.nombre} x${producto.cantidad}</small>
                    <small>S/ ${subtotal.toFixed(2)}</small>
                </div>
            `;
        });

        html += `
            <hr>
            <div class="d-flex justify-content-between align-items-center">
                <strong>Total: S/ ${(total + 5).toFixed(2)}</strong>
            </div>
        `;

        resumen.innerHTML = html;
    }

    /**
     * Envía el pedido a WhatsApp
     */
    async function enviarAWhatsApp() {
        // Validar formulario
        const nombre = document.getElementById('clienteNombre').value.trim();
        const dni = document.getElementById('clienteDni').value.trim();
        const telefono = document.getElementById('clienteTelefono').value.trim();

        if (!dni || dni.length !== 8) {
            alert('Por favor, ingresa un DNI válido de 8 dígitos');
            return;
        }

        if (!nombre || !telefono) {
            alert('Por favor, completa el nombre y teléfono del cliente');
            return;
        }

        if (carrito.length === 0) {
            alert('El carrito está vacío');
            return;
        }

        // Mostrar estado de carga
        const btnEnviar = document.getElementById('btnEnviarWhatsApp');
        const textoOriginal = btnEnviar.innerHTML;
        btnEnviar.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Procesando...';
        btnEnviar.disabled = true;

        try {
            // Verificar integridad de datos primero
            const integridadOk = await verificarIntegridadDatos();
            if (!integridadOk) {
                const limpiar = confirm('Se detectaron problemas en la base de datos. ¿Deseas limpiar el carrito y recargar productos frescos?');
                if (limpiar) {
                    limpiarCarritoYRecargar();
                    return;
                }
            }

            // Verificar productos disponibles
            await verificarProductosDisponibles();

            // Preparar datos para guardar en la base de datos
            console.log('Carrito actual:', carrito);

            const ventaData = {
                clienteNombre: nombre,
                clienteTelefono: telefono,
                clienteEmail: document.getElementById('clienteEmail').value.trim(),
                direccionEntrega: document.getElementById('direccionEntrega').value.trim(),
                observaciones: document.getElementById('observaciones').value.trim(),
                costoEnvio: 5.00,
                carrito: carrito.map(producto => {
                    console.log('Procesando producto:', producto);
                    const productoMapeado = {
                        id: parseInt(producto.id),
                        nombre: producto.nombre,
                        cantidad: producto.cantidad,
                        precio: producto.precio,
                        opcion: producto.opcion,
                        tipo: producto.tipo
                    };
                    console.log('Producto mapeado:', productoMapeado);
                    return productoMapeado;
                })
            };

            console.log('Datos de venta a enviar:', ventaData);
            try {
                // Guardar en la base de datos
                const response = await fetch('/api/public/ventas/procesar', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(ventaData)
                });

                console.log('Response status:', response.status);
                console.log('Response ok:', response.ok);

                //captura el texto de la respuesta
                const responseText = await response.text();
                console.log('Response text:', responseText);

                if (!response.ok) {
                    // Intentar parsear como JSON si es posible
                    let errorMessage = 'Error al procesar la venta';

                    try {
                        const errorData = JSON.parse(responseText);
                        errorMessage = errorData.message || errorData.error || errorMessage;
                    } catch (e) {
                        errorMessage = responseText || errorMessage;
                    }
                    throw new Error(errorMessage);
                }

            

             // Parsear la respuesta exitosa
            const result = JSON.parse(responseText);
            console.log('Resultado:', result);
            if (result.success) {
                // Construir mensaje para WhatsApp usando número de venta simplificado
                let mensaje = `🎂 *NUEVO PEDIDO - CANDY CAKES* 🎂\n\n`;
                mensaje += `📋 *Venta #:* ${result.numeroVenta}\n`;
                mensaje += `👤 *Cliente:* ${nombre}\n`;
                mensaje += `📱 *Teléfono:* ${telefono}\n`;

                const email = document.getElementById('clienteEmail').value.trim();
                if (email) {
                    mensaje += `📧 *Email:* ${email}\n`;
                }

                const direccion = document.getElementById('direccionEntrega').value.trim();
                if (direccion) {
                    mensaje += ` *Dirección:* ${direccion}\n`;
                }

                const observaciones = document.getElementById('observaciones').value.trim();
                if (observaciones) {
                    mensaje += ` *Observaciones:* ${observaciones}\n`;
                }

                mensaje += `\n🛒 *PRODUCTOS:*\n`;
                let total = 0;
                carrito.forEach(producto => {
                    const subtotal = producto.precio * producto.cantidad;
                    total += subtotal;
                    mensaje += `• ${producto.nombre} x${producto.cantidad} = S/ ${subtotal.toFixed(2)}\n`;
                });

                mensaje += `\n *RESUMEN:*\n`;
                mensaje += `Subtotal: S/ ${total.toFixed(2)}\n`;
                mensaje += `Envío: S/ 5.00\n`;
                mensaje += `*TOTAL: S/ ${(total + 5).toFixed(2)}*\n\n`;
                mensaje += `*Número de Venta: ${result.numeroVenta}*\n\n`;
                mensaje += `¡Gracias por tu pedido! `;

                // Número de WhatsApp del vendedor
                const numeroWhatsApp = '51978329692';

                // Usar la función openWhatsapp
                openWhatsapp(numeroWhatsApp, mensaje);

                // Limpiar carrito y actualizar vista
                localStorage.removeItem('carrito');
                carrito = [];
                mostrarCarrito();
                actualizarContadorCarrito();

                // Cerrar modal (asegúrate que siempre se cierra)
                const modalEl = document.getElementById('modalCheckout');
                if (modalEl) {
                    const modal = bootstrap.Modal.getInstance(modalEl);
                    if (modal) modal.hide();
                }

                // Mostrar mensaje de confirmación
                alert(`¡Pedido guardado y enviado a WhatsApp!\nNúmero de venta: ${result.numeroVenta}\nEl carrito ha sido limpiado.`);
            } else {
                throw new Error(result.message || 'Error al procesar la venta');
            }
            } catch (error) {
                console.error('Error completo al procesar venta:', error);
                alert('Error al procesar la venta: ' + error.message);
                throw error;
            }

        } finally {
            // Restaurar botón
            btnEnviar.innerHTML = textoOriginal;
            btnEnviar.disabled = false;

            // Cerrar modal también en caso de error
            const modalEl = document.getElementById('modalCheckout');
            if (modalEl) {
                const modal = bootstrap.Modal.getInstance(modalEl);
                if (modal) modal.hide();
            }
        }
    }

    /**
     * Limpia el carrito y recarga productos frescos
     */
    function limpiarCarritoYRecargar() {
        console.log('Limpiando carrito y recargando productos...');
        localStorage.removeItem('carrito');
        carrito = [];
        mostrarCarrito();
        actualizarContadorCarrito();

        // Recargar la página para obtener productos frescos
        window.location.reload();
    }

    /**
     * Verifica la integridad de datos en la base de datos
     */
    async function verificarIntegridadDatos() {
        try {
            console.log('Verificando integridad de datos...');
            const response = await fetch('/api/public/diagnostico/integridad');
            const data = await response.json();

            console.log('Diagnóstico de integridad:', data);

            if (data.productos_con_problemas > 0) {
                console.warn('Se encontraron productos con problemas:', data.productos_problematicos);
                alert(`Se encontraron ${data.productos_con_problemas} productos con problemas en la base de datos. Se recomienda limpiar el carrito.`);
                return false;
            }

            return true;
        } catch (error) {
            console.error('Error al verificar integridad:', error);
            return false;
        }
    }

    /**
     * Verifica que todos los productos del carrito existan en la base de datos
     */
    async function verificarProductosDisponibles() {
        try {
            const response = await fetch('/api/public/productos/verificar');
            const data = await response.json();

            console.log('Productos disponibles en BD:', data);
            console.log('Debug info:', data.debug);

            const productosDisponibles = data.productos || [];
            const idsDisponibles = productosDisponibles.map(p => p.id);

            console.log('IDs disponibles en BD:', idsDisponibles);
            console.log('IDs en el carrito:', carrito.map(p => p.id));

            // Verificar cada producto individualmente
            for (const producto of carrito) {
                const productoId = parseInt(producto.id);
                console.log(`Verificando producto ID ${productoId} (${producto.nombre})...`);

                // Verificar si el ID existe en la lista de IDs disponibles
                if (!idsDisponibles.includes(productoId)) {
                    console.error(`Producto ID ${productoId} no encontrado en BD`);
                    throw new Error(`El producto "${producto.nombre}" (ID: ${productoId}) no está disponible en la base de datos`);
                }

                // Verificar individualmente con el endpoint específico
                try {
                    const verificarResponse = await fetch(`/api/public/productos/verificar/${productoId}`);
                    const verificarData = await verificarResponse.json();

                    if (!verificarData.existe) {
                        throw new Error(`El producto "${producto.nombre}" (ID: ${productoId}) no existe en la base de datos`);
                    }

                    console.log(`Producto ID ${productoId} verificado correctamente:`, verificarData.producto);
                } catch (verificarError) {
                    console.error(`Error al verificar producto ID ${productoId}:`, verificarError);
                    throw verificarError;
                }
            }

            console.log('Todos los productos del carrito están disponibles en la BD');
        } catch (error) {
            console.error('Error al verificar productos:', error);
            throw error;
        }
    }

    /**
     * Muestra notificación de producto agregado
     */
    function mostrarNotificacionAgregado(nombreProducto) {
        // Crear toast si no existe
        if (!document.getElementById('toastAgregado')) {
            const toastHTML = `
                <div class="toast-container position-fixed bottom-0 end-0 p-3">
                    <div id="toastAgregado" class="toast" role="alert" aria-live="assertive" aria-atomic="true">
                        <div class="toast-header bg-success text-white">
                            <i class="fas fa-check-circle me-2"></i>
                            <strong class="me-auto">Producto Agregado</strong>
                        </div>
                        <div class="toast-body">
                            ${nombreProducto} agregado al carrito
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', toastHTML);
        }

        // Mostrar toast
        const toast = new bootstrap.Toast(document.getElementById('toastAgregado'));
        toast.show();
    }

    // Inicializar el carrito cuando se carga la página
    inicializarCarrito();
});
