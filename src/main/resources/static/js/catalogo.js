document.addEventListener('DOMContentLoaded', function () {
    const gridContainer = document.querySelector('.grid-container');
    const selectOrdenar = document.getElementById('ordenar');
    const listaCategorias = document.querySelector('.lista-categorias');

    // Variable global para el producto actual en el modal
    let productoActual = null;

    // --- LÓGICA DE URL Y PARÁMETROS ---
    function getUrlParameter(name) {
        const params = new URLSearchParams(window.location.search);
        return params.get(name);
    }

    function actualizarUrl(parametro, valor) {
        const url = new URL(window.location.href);
        if (!valor || valor === 'defecto') {
            url.searchParams.delete(parametro);
        } else {
            url.searchParams.set(parametro, valor);
        }
        window.location.href = url.toString();
    }

    // --- RENDERIZADO DE PRODUCTOS ---
    function renderProductos(productos) {
        gridContainer.innerHTML = '';

        if (!productos || productos.length === 0) {
            gridContainer.innerHTML = '<p class="text-center w-100">No se encontraron productos disponibles en este momento.</p>';
            return;
        }

        // Guardar productos en una variable global para acceder desde los eventos
        window.productosDisponibles = productos;

        productos.forEach((producto, index) => {
            // Agregar timestamp para evitar cache del navegador
            const timestamp = new Date().getTime();
            const imageUrl = producto.foto ? `/uploads/productos/${producto.foto}?v=${timestamp}` : '/images/placeholder.png';
            const precioFormateado = new Intl.NumberFormat('es-PE', {
                style: 'currency',
                currency: 'PEN'
            }).format(producto.precio);

            const productoCardHTML = `
            <div class="producto-card">
                <div class="producto-imagen">
                    <img src="${imageUrl}" alt="${producto.nombre}">
                    <div class="producto-overlay">
                        <button class="btn-ver-mas" data-producto-index="${index}">
                            Ver más
                        </button>
                        <button class="btn-agregar-carrito" data-producto-index="${index}">
                            <i class="fas fa-shopping-cart"></i>
                        </button>
                    </div>
                </div>
                <div class="producto-info">
                    <span class="producto-categoria">${producto.categoria ? producto.categoria.nombre : 'Sin Categoría'}</span>
                    <h4 class="producto-nombre">${producto.nombre}</h4>
                    <p class="producto-precio">${precioFormateado}</p>
                </div>
            </div>
        `;
            gridContainer.insertAdjacentHTML('beforeend', productoCardHTML);
        });

        // Agregar event listeners después de renderizar
        agregarEventListenersProductos();
    }

    function agregarEventListenersProductos() {
        // Event listeners para botones "Ver más"
        document.querySelectorAll('.btn-ver-mas').forEach(btn => {
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                const index = parseInt(this.getAttribute('data-producto-index'));
                const producto = window.productosDisponibles[index];
                console.log('Clic en Ver más, producto:', producto);
                mostrarDetalleProducto(producto);
            });
        });

        // Event listeners para botones de carrito
        document.querySelectorAll('.btn-agregar-carrito').forEach(btn => {
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                const index = parseInt(this.getAttribute('data-producto-index'));
                const producto = window.productosDisponibles[index];
                console.log('Clic en Agregar, producto:', producto);
                
            });
        });
    }

    // --- FETCH DE PRODUCTOS ---
    async function fetchProductos() {
        const categoria = getUrlParameter('categoria');
        const orden = getUrlParameter('orden');

        const params = new URLSearchParams();
        if (categoria) params.append('categoria', categoria);
        if (orden && orden !== 'defecto') params.append('orden', orden);

        const urlAPI = `/api/public/productos?${params.toString()}`;

        try {
            const response = await fetch(urlAPI);
            if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
            const data = await response.json();

            // Si la respuesta tiene structure content/data
            const productos = data.content || data.data || data;
            renderProductos(productos);
        } catch (error) {
            console.error('Error al cargar los productos:', error);
            gridContainer.innerHTML = '<p class="text-center w-100 text-danger">Hubo un problema al cargar los productos. Por favor, inténtalo más tarde.</p>';
        }
    }

    // --- EVENTOS DE FILTROS ---
    if (listaCategorias) {
        listaCategorias.querySelectorAll('a').forEach(enlace => {
            const categoriaUrl = getUrlParameter('categoria');
            const hrefCategoria = enlace.getAttribute('data-categoria-slug');

            if (categoriaUrl === hrefCategoria) {
                enlace.classList.add('activo');
            } else if (!categoriaUrl && hrefCategoria === 'todos') {
                enlace.classList.add('activo');
            }

            enlace.addEventListener('click', function (e) {
                e.preventDefault();
                const categoriaSlug = this.getAttribute('data-categoria-slug');
                actualizarUrl('categoria', categoriaSlug === 'todos' ? '' : categoriaSlug);
            });
        });
    }

    if (selectOrdenar) {
        const ordenActual = getUrlParameter('orden') || 'defecto';
        selectOrdenar.value = ordenActual;
        selectOrdenar.addEventListener('change', function () {
            actualizarUrl('orden', this.value);
        });
    }

    // Cargar productos inicialmente
    fetchProductos();

    // ============================================================
    // FUNCIONES DEL MODAL DE PRODUCTO
    // ============================================================

    window.mostrarDetalleProducto = function (producto) {
        console.log('=== MOSTRANDO DETALLE DE PRODUCTO ===');
        console.log('Producto completo:', producto);
        console.log('ID:', producto.id);
        console.log('Nombre:', producto.nombre);
        console.log('Tipo producto:', producto.tipoProducto);
        console.log('Cantidad base:', producto.cantidadBase);

        productoActual = producto;

        // Verificar que jQuery esté disponible
        if (typeof $ === 'undefined') {
            console.error('jQuery no está disponible');
            alert('Error: jQuery no está cargado');
            return;
        }

        // Verificar que el modal exista
        const modalElement = document.getElementById('modalDetalleProducto');
        if (!modalElement) {
            console.error('Modal no encontrado');
            alert('Error: Modal no encontrado');
            return;
        }

        console.log('Modal encontrado:', modalElement);

        // Información básica
        const timestamp = new Date().getTime();
        $('#modalProductoImagen').attr('src', producto.foto ? `/uploads/productos/${producto.foto}?v=${timestamp}` : '/images/placeholder.png');
        $('#modalProductoNombre').text(producto.nombre);
        $('#modalProductoDescripcion').text(producto.descripcion || 'Delicioso producto hecho con los mejores ingredientes.');

        // Determinar tipo de producto
        const tipoProducto = producto.tipoProducto || determinarTipoProducto(producto);
        const cantidadBase = producto.cantidadBase || (tipoProducto === 'cantidad' ? 10 : 1);

        console.log('→ Tipo determinado:', tipoProducto);
        console.log('→ Cantidad base final:', cantidadBase);

        // Mostrar opciones según el tipo
        $('#opcionesProducto').empty();

        switch (tipoProducto) {
            case 'torta':
                console.log('→ Mostrando opciones de TORTA');
                mostrarOpcionesTorta(producto);
                break;
            case 'cheesecake':
                console.log('→ Mostrando opciones de CHEESECAKE');
                mostrarOpcionesCheesecake(producto);
                break;
            case 'bocaditos':
                console.log('→ Mostrando opciones de BOCADITOS');
                mostrarOpcionesBocaditos(producto);
                break;
            case 'cantidad':
                console.log('→ Mostrando opciones de CANTIDAD');
                mostrarOpcionesCantidad(producto, cantidadBase);
                break;
            default:
                console.log('→ Mostrando opciones de UNIDAD');
                mostrarOpcionesUnidad(producto);
        }

        console.log('Intentando mostrar modal...');
        $('#modalDetalleProducto').modal('show');
        console.log('Modal show ejecutado');
    };


    function determinarTipoProducto(producto) {
    console.log('=== DETERMINANDO TIPO POR CATEGORÍA ===');
    console.log('Producto:', producto.nombre);
    console.log('tipoProducto BD:', producto.tipoProducto);
    
    // PRIORIDAD 1: Si viene del backend, usarlo SIEMPRE
    if (producto.tipoProducto) {
        console.log('✓ Usando tipo del backend:', producto.tipoProducto);
        return producto.tipoProducto;
    }
    
    // PRIORIDAD 2: Fallback por categoría (por si acaso)
    const categoriaId = producto.categoria?.id || producto.idCategoria || producto.id_categorias;
    console.log('Categoría ID:', categoriaId);
    
    const mapeoCategoria = {
        1: 'torta',           // Tortas
        2: 'cheesecake',      // Cheesecakes
        3: 'cantidad',        // Minidonas
        4: 'cantidad',        // Corazones diamantados
        5: 'cantidad',        // Cake Pop
        6: 'cantidad',        // Trufas
        7: 'cantidad',        // Paletas
        8: 'cantidad',        // Alfajores
        9: 'cantidad',        // Triples
        10: 'cantidad',       // Mini Sandwiches
        11: 'cantidad',       // Nuggets
        12: 'cantidad'        // Tequeños
    };
    
    const tipo = mapeoCategoria[categoriaId] || 'unidad';
    console.log('✓ Tipo por categoría:', tipo);
    return tipo;
}

    // ========== TORTAS (solo por kilo) ==========
    function mostrarOpcionesTorta(producto) {
        const html = `
            <div class="mb-3">
                <label class="form-label fw-bold">
                    <i class="fas fa-birthday-cake"></i> Selecciona el tamaño:
                </label>
                <div class="btn-group d-flex" role="group">
                    <input type="radio" class="btn-check" name="opcionProducto" id="opt3_4" value="3/4" data-tipo="kilo" autocomplete="off">
                    <label class="btn btn-outline-primary" for="opt3_4">3/4 kilo</label>

                    <input type="radio" class="btn-check" name="opcionProducto" id="opt1_2" value="1/2" data-tipo="kilo" autocomplete="off">
                    <label class="btn btn-outline-primary" for="opt1_2">1/2 kilo</label>

                    <input type="radio" class="btn-check" name="opcionProducto" id="opt1" value="1" data-tipo="kilo" checked autocomplete="off">
                    <label class="btn btn-outline-primary" for="opt1">1 kilo</label>
                </div>
                <div class="alert alert-info mt-2 mb-0 py-2">
                    <small><i class="fas fa-info-circle"></i> Precio por kilo: <strong>S/ ${parseFloat(producto.precio).toFixed(2)}</strong></small>
                </div>
            </div>
        `;

        $('#opcionesProducto').html(html);
        $('#modalProductoPrecio').text(`S/ ${parseFloat(producto.precio).toFixed(2)}`);

        $('input[name="opcionProducto"]').on('change', () => actualizarPrecioModal(producto));
    }

    // ========== CHEESECAKES (kilo o vasito) ==========
    function mostrarOpcionesCheesecake(producto) {
        const precioVasito = parseFloat(producto.precio) * 0.15;

        const html = `
            <div class="mb-3">
                <label class="form-label fw-bold">
                    <i class="fas fa-glass-whiskey"></i> ¿Cómo lo prefieres?
                </label>

                <div class="btn-group d-flex mb-3" role="group">
                    <input type="radio" class="btn-check" name="tipoCheese" id="cheeseKilo" value="kilo" checked autocomplete="off">
                    <label class="btn btn-outline-success" for="cheeseKilo">
                        <i class="fas fa-birthday-cake"></i> Por Kilo
                    </label>

                    <input type="radio" class="btn-check" name="tipoCheese" id="cheeseVasito" value="vasito" autocomplete="off">
                    <label class="btn btn-outline-success" for="cheeseVasito">
                        <i class="fas fa-glass-whiskey"></i> En Vasito
                    </label>
                </div>

                <div id="opcionesKilo" class="opciones-grupo">
                    <div class="btn-group d-flex" role="group">
                        <input type="radio" class="btn-check" name="opcionProducto" id="cheese3_4" value="3/4" data-tipo="kilo" autocomplete="off">
                        <label class="btn btn-outline-primary" for="cheese3_4">3/4 kilo</label>

                        <input type="radio" class="btn-check" name="opcionProducto" id="cheese1_2" value="1/2" data-tipo="kilo" autocomplete="off">
                        <label class="btn btn-outline-primary" for="cheese1_2">1/2 kilo</label>

                        <input type="radio" class="btn-check" name="opcionProducto" id="cheese1" value="1" data-tipo="kilo" checked autocomplete="off">
                        <label class="btn btn-outline-primary" for="cheese1">1 kilo</label>
                    </div>
                    <div class="alert alert-info mt-2 mb-0 py-2">
                        <small><i class="fas fa-info-circle"></i> Precio por kilo: <strong>S/ ${parseFloat(producto.precio).toFixed(2)}</strong></small>
                    </div>
                </div>

                <div id="opcionesVasito" class="opciones-grupo" style="display: none;">
                    <label class="form-label">Cantidad de vasitos:</label>
                    <div class="input-group" style="max-width: 200px;">
                        <button class="btn btn-outline-secondary" type="button" onclick="cambiarCantidad(-1, 'vasito')">
                            <i class="fas fa-minus"></i>
                        </button>
                        <input type="number" class="form-control text-center" id="cantidadVasitos" value="1" min="1" max="50" data-tipo="vasito">
                        <button class="btn btn-outline-secondary" type="button" onclick="cambiarCantidad(1, 'vasito')">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <div class="alert alert-info mt-2 mb-0 py-2">
                        <small><i class="fas fa-info-circle"></i> Precio por vasito: <strong>S/ ${precioVasito.toFixed(2)}</strong></small>
                    </div>
                </div>
            </div>
        `;

        $('#opcionesProducto').html(html);
        $('#modalProductoPrecio').text(`S/ ${parseFloat(producto.precio).toFixed(2)}`);

        $('input[name="tipoCheese"]').on('change', function () {
            const tipo = $(this).val();
            if (tipo === 'kilo') {
                $('#opcionesKilo').show();
                $('#opcionesVasito').hide();
            } else {
                $('#opcionesKilo').hide();
                $('#opcionesVasito').show();
            }
            actualizarPrecioModal(producto);
        });

        $('input[name="opcionProducto"]').on('change', () => actualizarPrecioModal(producto));
        $('#cantidadVasitos').on('input', () => actualizarPrecioModal(producto));
    }

    // ========== BOCADITOS (25, 50, 100) ==========
    function mostrarOpcionesBocaditos(producto) {
        const html = `
            <div class="mb-3">
                <label class="form-label fw-bold">
                    <i class="fas fa-cookie-bite"></i> Selecciona la cantidad:
                </label>
                <div class="btn-group d-flex" role="group">
                    <input type="radio" class="btn-check" name="opcionProducto" id="boca25" value="25" data-tipo="bocaditos" autocomplete="off">
                    <label class="btn btn-outline-primary" for="boca25">25 und.</label>

                    <input type="radio" class="btn-check" name="opcionProducto" id="boca50" value="50" data-tipo="bocaditos" checked autocomplete="off">
                    <label class="btn btn-outline-primary" for="boca50">50 und.</label>

                    <input type="radio" class="btn-check" name="opcionProducto" id="boca100" value="100" data-tipo="bocaditos" autocomplete="off">
                    <label class="btn btn-outline-primary" for="boca100">100 und.</label>
                </div>
                <div class="alert alert-info mt-2 mb-0 py-2">
                    <small><i class="fas fa-info-circle"></i> Precio base (50 unidades): <strong>S/ ${parseFloat(producto.precio).toFixed(2)}</strong></small>
                </div>
            </div>
        `;

        $('#opcionesProducto').html(html);
        $('#modalProductoPrecio').text(`S/ ${parseFloat(producto.precio).toFixed(2)}`);

        $('input[name="opcionProducto"]').on('change', () => actualizarPrecioModal(producto));
    }

    // ========== PRODUCTOS POR CANTIDAD ==========
    function mostrarOpcionesCantidad(producto, cantidadBase) {
    // Para bocaditos, el precio en la BD ya es el precio unitario, no se divide
    const precioUnitario = parseFloat(producto.precio);
    const categoriaId = producto.categoria?.id || producto.idCategoria || producto.id_categorias;
    
    // Obtener configuración según la categoría
    const config = obtenerOpcionesPorCategoria(categoriaId, producto.nombre);
    
    const opcionesBotones = config.opciones.map((opt, idx) => {
        const checked = opt.valor === config.defecto ? 'checked' : '';
        return `
            <input type="radio" class="btn-check" name="opcionCantidad" id="cant${opt.valor}" 
                   value="${opt.valor}" data-tipo="cantidad" ${checked} autocomplete="off">
            <label class="btn btn-outline-primary" for="cant${opt.valor}">${opt.label}</label>
        `;
    }).join('');

    const html = `
        <div class="mb-3">
            <label class="form-label fw-bold">
                <i class="fas fa-layer-group"></i> Selecciona la cantidad:
            </label>

            <div class="btn-group d-flex mb-3" role="group">
                ${opcionesBotones}
            </div>

            <div class="text-center mb-2">
                <span class="badge bg-secondary">O cantidad personalizada</span>
            </div>

            <div class="input-group" style="max-width: 250px; margin: 0 auto;">
                <button class="btn btn-outline-secondary" type="button" onclick="cambiarCantidad(-1, 'personalizada')">
                    <i class="fas fa-minus"></i>
                </button>
                <input type="number" class="form-control text-center" id="cantidadPersonalizada" 
                       placeholder="Cantidad" min="1" max="500" data-tipo="personalizada">
                <button class="btn btn-outline-secondary" type="button" onclick="cambiarCantidad(1, 'personalizada')">
                    <i class="fas fa-plus"></i>
                </button>
            </div>

            <div class="alert alert-info mt-3 mb-0 py-2">
                <small>
                    <i class="fas fa-info-circle"></i>
                    Precio por unidad: <strong>S/ ${precioUnitario.toFixed(2)}</strong>
                </small>
            </div>
        </div>
    `;

    $('#opcionesProducto').html(html);
    
    // Calcular precio inicial
    const cantidadDefecto = config.defecto;
    $('#modalProductoPrecio').text(`S/ ${(precioUnitario * cantidadDefecto).toFixed(2)}`);

    // Event listeners
    $('input[name="opcionCantidad"]').on('change', function() {
        $('#cantidadPersonalizada').val('');
        actualizarPrecioModal(producto);
    });

    $('#cantidadPersonalizada').on('input', function() {
        if ($(this).val()) {
            $('input[name="opcionCantidad"]').prop('checked', false);
        }
        actualizarPrecioModal(producto);
    });
}

    // ========== PRODUCTOS POR UNIDAD SIMPLE ==========
    function mostrarOpcionesUnidad(producto) {
        const html = `
            <div class="mb-3">
                <label class="form-label fw-bold">Cantidad:</label>
                <div class="input-group" style="max-width: 200px; margin: 0 auto;">
                    <button class="btn btn-outline-secondary" type="button" onclick="cambiarCantidad(-1, 'unidad')">
                        <i class="fas fa-minus"></i>
                    </button>
                    <input type="number" class="form-control text-center" id="cantidadUnidad" value="1" min="1" max="100" data-tipo="unidad">
                    <button class="btn btn-outline-secondary" type="button" onclick="cambiarCantidad(1, 'unidad')">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                <div class="alert alert-info mt-3 mb-0 py-2">
                    <small><i class="fas fa-info-circle"></i> Precio por unidad: <strong>S/ ${parseFloat(producto.precio).toFixed(2)}</strong></small>
                </div>
            </div>
        `;

        $('#opcionesProducto').html(html);
        $('#modalProductoPrecio').text(`S/ ${parseFloat(producto.precio).toFixed(2)}`);

        $('#cantidadUnidad').on('input', () => actualizarPrecioModal(producto));
    }

    // ========== FUNCIONES AUXILIARES ==========
    window.cambiarCantidad = function (delta, tipo) {
        let input;
        if (tipo === 'vasito') input = $('#cantidadVasitos');
        else if (tipo === 'personalizada') input = $('#cantidadPersonalizada');
        else input = $('#cantidadUnidad');

        if (input.length) {
            let cantidad = parseInt(input.val()) || 1;
            const max = parseInt(input.attr('max')) || 100;
            cantidad = Math.max(1, Math.min(max, cantidad + delta));
            input.val(cantidad).trigger('input');
        }
    };

    function actualizarPrecioModal(producto) {
        if (!producto) return;

        const precioBase = parseFloat(producto.precio);
        const cantidadBase = producto.cantidadBase || 10;
        let precioFinal = precioBase;

        const tipoProducto = producto.tipoProducto || determinarTipoProducto(producto);

        if (tipoProducto === 'cheesecake') {
            const tipoCheese = $('input[name="tipoCheese"]:checked').val();
            if (tipoCheese === 'vasito') {
                const cantidad = parseInt($('#cantidadVasitos').val()) || 1;
                precioFinal = precioBase * 0.15 * cantidad;
            } else {
                const valor = $('input[name="opcionProducto"]:checked').val();
                if (valor === '3/4') precioFinal = precioBase * 0.75;
                else if (valor === '1/2') precioFinal = precioBase * 0.5;
            }
        } else if (tipoProducto === 'torta') {
            const valor = $('input[name="opcionProducto"]:checked').val();
            if (valor === '3/4') precioFinal = precioBase * 0.75;
            else if (valor === '1/2') precioFinal = precioBase * 0.5;
        } else if (tipoProducto === 'bocaditos') {
            const cantidad = parseInt($('input[name="opcionProducto"]:checked').val()) || 50;
            // Para bocaditos, el precio en la BD ya es el precio unitario
            precioFinal = precioBase * cantidad;
        } else if (tipoProducto === 'cantidad') {
            // Para bocaditos, el precio en la BD ya es el precio unitario
            const precioUnitario = precioBase;
            const cantPersonalizada = parseInt($('#cantidadPersonalizada').val());

            if (cantPersonalizada) {
                precioFinal = precioUnitario * cantPersonalizada;
            } else {
                const cantidad = parseInt($('input[name="opcionCantidad"]:checked').val()) || 50;
                precioFinal = precioUnitario * cantidad;
            }
        } else {
            const cantidad = parseInt($('#cantidadUnidad').val()) || 1;
            precioFinal = precioBase * cantidad;
        }

        $('#modalProductoPrecio').text(`S/ ${precioFinal.toFixed(2)}`);
    }
    function obtenerOpcionesPorCategoria(categoriaId, nombreProducto) {
    const nombreLower = nombreProducto.toLowerCase();
    
    // Configuración de opciones por categoría
    const configuraciones = {
        // Alfajores (categoría 8): opciones especiales
        8: {
            opciones: [
                { valor: 50, label: '50 und.' },
                { valor: 100, label: '100 und.' },
                { valor: 200, label: '200 und.' }
            ],
            defecto: 50
        },
        // Bocaditos: si existen
        13: {
            opciones: [
                { valor: 25, label: '25 und.' },
                { valor: 50, label: '50 und.' },
                { valor: 100, label: '100 und.' }
            ],
            defecto: 50
        },
        // Productos estándar por cantidad (cake pops, trufas, etc.)
        default: {
            opciones: [
                { valor: 10, label: '10 und.' },
                { valor: 25, label: '25 und.' },
                { valor: 50, label: '50 und.' },
                { valor: 100, label: '100 und.' }
            ],
            defecto: 10
        }
    };
    
    return configuraciones[categoriaId] || configuraciones.default;
}

    // ========== AGREGAR AL CARRITO ==========
    window.agregarAlCarritoDesdeModal = function () {
        if (!productoActual) {
            Swal.fire('Error', 'No hay producto seleccionado', 'error');
            return;
        }

        const tipoProducto = productoActual.tipoProducto || determinarTipoProducto(productoActual);
        const precioBase = parseFloat(productoActual.precio);
        const cantidadBase = productoActual.cantidadBase || 10;

        let opcionSeleccionada = '';
        let descripcionOpcion = '';
        let precioFinal = precioBase;

        // Determinar opción y precio
        if (tipoProducto === 'cheesecake') {
            const tipoCheese = $('input[name="tipoCheese"]:checked').val();
            if (tipoCheese === 'vasito') {
                const cantidad = parseInt($('#cantidadVasitos').val()) || 1;
                opcionSeleccionada = cantidad + ' vasitos';
                descripcionOpcion = `${cantidad} vasito${cantidad > 1 ? 's' : ''}`;
                precioFinal = precioBase * 0.15 * cantidad;
            } else {
                opcionSeleccionada = $('input[name="opcionProducto"]:checked').val();
                if (!opcionSeleccionada) {
                    Swal.fire('Advertencia', 'Selecciona el tamaño del cheesecake', 'warning');
                    return;
                }
                descripcionOpcion = opcionSeleccionada + ' kilo';
                if (opcionSeleccionada === '3/4') precioFinal = precioBase * 0.75;
                else if (opcionSeleccionada === '1/2') precioFinal = precioBase * 0.5;
            }
        } else if (tipoProducto === 'torta') {
            opcionSeleccionada = $('input[name="opcionProducto"]:checked').val();
            if (!opcionSeleccionada) {
                Swal.fire('Advertencia', 'Selecciona el tamaño de la torta', 'warning');
                return;
            }
            descripcionOpcion = opcionSeleccionada + ' kilo';
            if (opcionSeleccionada === '3/4') precioFinal = precioBase * 0.75;
            else if (opcionSeleccionada === '1/2') precioFinal = precioBase * 0.5;
        } else if (tipoProducto === 'bocaditos') {
            opcionSeleccionada = $('input[name="opcionProducto"]:checked').val();
            if (!opcionSeleccionada) {
                Swal.fire('Advertencia', 'Selecciona la cantidad de bocaditos', 'warning');
                return;
            }
            const cantidad = parseInt(opcionSeleccionada);
            // Para bocaditos, el precio en la BD ya es el precio unitario, no se divide
            const precioUnitario = precioBase;
            descripcionOpcion = cantidad + ' unidades';
            precioFinal = precioUnitario * cantidad;
            
            // Crear item con precio unitario correcto
            const item = {
                id: productoActual.id,
                nombre: productoActual.nombre,
                precio: precioUnitario, // Guardar precio unitario, no el total
                cantidad: cantidad, // Guardar la cantidad real
                opcion: opcionSeleccionada,
                tipo: tipoProducto,
                foto: productoActual.foto
            };
            
            console.log('Agregando al carrito:', item);
            agregarAlCarrito(item);
            $('#modalDetalleProducto').modal('hide');
            Swal.fire({
                icon: 'success',
                title: '¡Agregado al carrito!',
                html: `
                    <div class="text-start">
                        <strong>${productoActual.nombre}</strong><br>
                        <span class="text-muted">${descripcionOpcion}</span>
                    </div>
                `,
                timer: 2000,
                showConfirmButton: false
            });
            return;
        } else if (tipoProducto === 'cantidad') {
            // Para productos tipo cantidad, el precio en la BD ya es el precio unitario
            const precioUnitario = precioBase;
            const cantPersonalizada = parseInt($('#cantidadPersonalizada').val());

            let cantidad;
            if (cantPersonalizada) {
                cantidad = cantPersonalizada;
            } else {
                const opcion = $('input[name="opcionCantidad"]:checked').val();
                if (!opcion) {
                    Swal.fire('Advertencia', 'Selecciona una cantidad', 'warning');
                    return;
                }
                cantidad = parseInt(opcion);
            }

            opcionSeleccionada = cantidad + ' unidades';
            descripcionOpcion = cantidad + ' unidad' + (cantidad > 1 ? 'es' : '');
            precioFinal = precioUnitario * cantidad;
            
            // Crear item con precio unitario correcto
            const item = {
                id: productoActual.id,
                nombre: productoActual.nombre,
                precio: precioUnitario, // Guardar precio unitario, no el total
                cantidad: cantidad, // Guardar la cantidad real
                opcion: opcionSeleccionada,
                tipo: tipoProducto,
                foto: productoActual.foto
            };
            
            console.log('Agregando al carrito:', item);
            agregarAlCarrito(item);
            $('#modalDetalleProducto').modal('hide');
            Swal.fire({
                icon: 'success',
                title: '¡Agregado al carrito!',
                html: `
                    <div class="text-start">
                        <strong>${productoActual.nombre}</strong><br>
                        <span class="text-muted">${descripcionOpcion}</span>
                    </div>
                `,
                timer: 2000,
                showConfirmButton: false
            });
            return;
        } else {
            const cantidad = parseInt($('#cantidadUnidad').val()) || 1;
            opcionSeleccionada = 'unidad';
            descripcionOpcion = cantidad + ' unidad' + (cantidad > 1 ? 'es' : '');
            precioFinal = precioBase * cantidad;
        }

        // Crear item
        const item = {
            id: productoActual.id,
            nombre: productoActual.nombre,
            precio: precioFinal,
            cantidad: 1,
            opcion: opcionSeleccionada,
            tipo: tipoProducto,
            foto: productoActual.foto
        };

        console.log('Agregando al carrito:', item);

        // Agregar al carrito
        agregarAlCarrito(item);

        // Cerrar modal
        $('#modalDetalleProducto').modal('hide');

        // Confirmación
        Swal.fire({
            icon: 'success',
            title: '¡Agregado al carrito!',
            html: `
                <div class="text-start">
                    <strong>${productoActual.nombre}</strong><br>
                    <span class="text-muted">${descripcionOpcion}</span>
                </div>
            `,
            timer: 2000,
            showConfirmButton: false
        });
    };

    // Función para agregar al carrito (reutiliza la que ya tienes)
    function agregarAlCarrito(item) {
        let carrito = JSON.parse(localStorage.getItem('carrito')) || [];

        // Verificar si el producto ya está en el carrito con la misma opción
        const index = carrito.findIndex(p => p.id === item.id && p.opcion === item.opcion);

        if (index !== -1) {
            // Si ya existe, incrementar cantidad
            carrito[index].cantidad++;
            carrito[index].precio = parseFloat(carrito[index].precio) + parseFloat(item.precio);
        } else {
            // Si no existe, agregar nuevo
            carrito.push(item);
        }

        localStorage.setItem('carrito', JSON.stringify(carrito));

        // Actualizar contador del carrito (si tienes uno)
        actualizarContadorCarrito();
    }

    function actualizarContadorCarrito() {
        const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
        const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);

        const badge = document.querySelector('.carrito-badge') || document.querySelector('.badge');
        if (badge) {
            badge.textContent = totalItems;
            badge.style.display = totalItems > 0 ? 'inline-block' : 'none';
        }
    }
});