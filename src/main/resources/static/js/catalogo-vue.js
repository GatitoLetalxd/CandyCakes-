const { createApp } = Vue;

createApp({
    data() {
        return {
            productos: [],
            productosFiltrados: [],
            categorias: [],
            categoriaSeleccionada: '',
            ordenSeleccionado: 'defecto',
            busqueda: '',
            cargando: false,
            mostrarModal: false,
            productoActual: null,
            opcionesProducto: {
                tipo: null,
                opcionSeleccionada: null,
                cantidadPersonalizada: null,
                cantidadUnidad: 1,
                cantidadVasitos: 1,
                tipoCheese: 'kilo'
            },
            precioCalculado: 0,
            carrito: []
        }
    },
    computed: {
        productosMostrados() {
            let productos = this.productosFiltrados;
            
            // Filtrar por categoría
            if (this.categoriaSeleccionada && this.categoriaSeleccionada !== 'todos') {
                productos = productos.filter(p => 
                    p.categoria && p.categoria.nombre === this.categoriaSeleccionada
                );
            }
            
            // Ordenar
            if (this.ordenSeleccionado === 'precio-asc') {
                productos = [...productos].sort((a, b) => parseFloat(a.precio) - parseFloat(b.precio));
            } else if (this.ordenSeleccionado === 'precio-desc') {
                productos = [...productos].sort((a, b) => parseFloat(b.precio) - parseFloat(a.precio));
            }
            
            return productos;
        },
        contadorCarrito() {
            return this.carrito.reduce((sum, item) => sum + (item.cantidad || 1), 0);
        }
    },
    mounted() {
        this.cargarProductos();
        this.cargarCategorias();
        this.actualizarCarrito();
        this.leerParametrosURL();
        this.actualizarContadorCarrito();
    },
    methods: {
        leerParametrosURL() {
            const params = new URLSearchParams(window.location.search);
            const categoria = params.get('categoria');
            const orden = params.get('orden');
            
            if (categoria) this.categoriaSeleccionada = categoria;
            if (orden) this.ordenSeleccionado = orden;
        },
        async cargarProductos() {
            this.cargando = true;
            try {
                const params = new URLSearchParams();
                if (this.categoriaSeleccionada && this.categoriaSeleccionada !== 'todos') {
                    params.append('categoria', this.categoriaSeleccionada);
                }
                if (this.ordenSeleccionado && this.ordenSeleccionado !== 'defecto') {
                    params.append('orden', this.ordenSeleccionado);
                }
                
                const response = await fetch(`/api/public/productos?${params.toString()}`);
                if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
                
                const data = await response.json();
                this.productos = data.content || data.data || data;
                this.productosFiltrados = [...this.productos];
            } catch (error) {
                console.error('Error al cargar productos:', error);
            } finally {
                this.cargando = false;
            }
        },
        async cargarCategorias() {
            try {
                const response = await fetch('/api/public/categorias');
                if (response.ok) {
                    this.categorias = await response.json();
                }
            } catch (error) {
                console.error('Error al cargar categorías:', error);
            }
        },
        filtrarPorCategoria(categoria) {
            this.categoriaSeleccionada = categoria;
            this.actualizarURL();
            this.cargarProductos();
        },
        cambiarOrden() {
            this.actualizarURL();
            // Los productos ya se ordenan en computed
        },
        actualizarURL() {
            const url = new URL(window.location.href);
            if (this.categoriaSeleccionada && this.categoriaSeleccionada !== 'todos') {
                url.searchParams.set('categoria', this.categoriaSeleccionada);
            } else {
                url.searchParams.delete('categoria');
            }
            if (this.ordenSeleccionado && this.ordenSeleccionado !== 'defecto') {
                url.searchParams.set('orden', this.ordenSeleccionado);
            } else {
                url.searchParams.delete('orden');
            }
            window.history.pushState({}, '', url.toString());
        },
        mostrarDetalleProducto(producto) {
            this.productoActual = producto;
            const tipo = this.determinarTipoProducto(producto);
            this.opcionesProducto = {
                tipo: tipo,
                opcionSeleccionada: tipo === 'torta' ? '1' : (tipo === 'bocaditos' ? '50' : (tipo === 'cantidad' ? this.obtenerOpcionesPorCategoria(producto.categoria?.id || producto.idCategoria).defecto.toString() : null)),
                cantidadPersonalizada: null,
                cantidadUnidad: 1,
                cantidadVasitos: 1,
                tipoCheese: 'kilo'
            };
            this.calcularPrecio();
            this.mostrarModal = true;
        },
        determinarTipoProducto(producto) {
            if (producto.tipoProducto) return producto.tipoProducto;
            
            const categoriaId = producto.categoria?.id || producto.idCategoria || producto.id_categorias;
            const mapeoCategoria = {
                1: 'torta',
                2: 'cheesecake',
                3: 'cantidad',
                4: 'cantidad',
                5: 'cantidad',
                6: 'cantidad',
                7: 'cantidad',
                8: 'cantidad',
                9: 'cantidad',
                10: 'cantidad',
                11: 'cantidad',
                12: 'cantidad'
            };
            return mapeoCategoria[categoriaId] || 'unidad';
        },
        calcularPrecio() {
            if (!this.productoActual) return;
            
            const precioBase = parseFloat(this.productoActual.precio);
            const tipo = this.opcionesProducto.tipo;
            let precioFinal = precioBase;
            
            if (tipo === 'cheesecake') {
                if (this.opcionesProducto.tipoCheese === 'vasito') {
                    precioFinal = precioBase * 0.15 * this.opcionesProducto.cantidadVasitos;
                } else {
                    const valor = this.opcionesProducto.opcionSeleccionada;
                    if (valor === '3/4') precioFinal = precioBase * 0.75;
                    else if (valor === '1/2') precioFinal = precioBase * 0.5;
                }
            } else if (tipo === 'torta') {
                const valor = this.opcionesProducto.opcionSeleccionada;
                if (valor === '3/4') precioFinal = precioBase * 0.75;
                else if (valor === '1/2') precioFinal = precioBase * 0.5;
            } else if (tipo === 'bocaditos') {
                const cantidad = parseInt(this.opcionesProducto.opcionSeleccionada) || 50;
                precioFinal = precioBase * cantidad;
            } else if (tipo === 'cantidad') {
                const precioUnitario = precioBase;
                const cantidad = this.opcionesProducto.cantidadPersonalizada || 
                                parseInt(this.opcionesProducto.opcionSeleccionada) || 50;
                precioFinal = precioUnitario * cantidad;
            } else {
                precioFinal = precioBase * this.opcionesProducto.cantidadUnidad;
            }
            
            this.precioCalculado = precioFinal;
        },
        cambiarCantidad(delta, tipo) {
            if (tipo === 'unidad') {
                this.opcionesProducto.cantidadUnidad = Math.max(1, 
                    Math.min(100, this.opcionesProducto.cantidadUnidad + delta));
            } else if (tipo === 'vasito') {
                this.opcionesProducto.cantidadVasitos = Math.max(1, 
                    Math.min(50, this.opcionesProducto.cantidadVasitos + delta));
            } else if (tipo === 'personalizada') {
                const actual = this.opcionesProducto.cantidadPersonalizada || 1;
                this.opcionesProducto.cantidadPersonalizada = Math.max(1, 
                    Math.min(500, actual + delta));
            }
            this.calcularPrecio();
        },
        agregarAlCarrito() {
            if (!this.productoActual) return;
            
            const tipo = this.opcionesProducto.tipo;
            const precioBase = parseFloat(this.productoActual.precio);
            let item = {};
            let descripcionOpcion = '';
            
            if (tipo === 'cheesecake') {
                if (this.opcionesProducto.tipoCheese === 'vasito') {
                    const cantidad = this.opcionesProducto.cantidadVasitos || 1;
                    descripcionOpcion = `${cantidad} vasito${cantidad > 1 ? 's' : ''}`;
                    item = {
                        id: this.productoActual.id,
                        nombre: this.productoActual.nombre,
                        precio: this.precioCalculado,
                        cantidad: 1,
                        opcion: cantidad + ' vasitos',
                        tipo: tipo,
                        foto: this.productoActual.foto
                    };
                } else {
                    const opcion = this.opcionesProducto.opcionSeleccionada || '1';
                    if (!opcion) {
                        Swal.fire('Advertencia', 'Selecciona el tamaño del cheesecake', 'warning');
                        return;
                    }
                    descripcionOpcion = opcion + ' kilo';
                    item = {
                        id: this.productoActual.id,
                        nombre: this.productoActual.nombre,
                        precio: this.precioCalculado,
                        cantidad: 1,
                        opcion: opcion,
                        tipo: tipo,
                        foto: this.productoActual.foto
                    };
                }
            } else if (tipo === 'torta') {
                const opcion = this.opcionesProducto.opcionSeleccionada || '1';
                if (!opcion) {
                    Swal.fire('Advertencia', 'Selecciona el tamaño de la torta', 'warning');
                    return;
                }
                descripcionOpcion = opcion + ' kilo';
                item = {
                    id: this.productoActual.id,
                    nombre: this.productoActual.nombre,
                    precio: this.precioCalculado,
                    cantidad: 1,
                    opcion: opcion,
                    tipo: tipo,
                    foto: this.productoActual.foto
                };
            } else if (tipo === 'bocaditos') {
                const opcion = this.opcionesProducto.opcionSeleccionada;
                if (!opcion) {
                    Swal.fire('Advertencia', 'Selecciona la cantidad de bocaditos', 'warning');
                    return;
                }
                const cantidad = parseInt(opcion);
                const precioUnitario = precioBase;
                descripcionOpcion = cantidad + ' unidades';
                item = {
                    id: this.productoActual.id,
                    nombre: this.productoActual.nombre,
                    precio: precioUnitario,
                    cantidad: cantidad,
                    opcion: opcion,
                    tipo: tipo,
                    foto: this.productoActual.foto
                };
            } else if (tipo === 'cantidad') {
                const precioUnitario = precioBase;
                const cantidad = this.opcionesProducto.cantidadPersonalizada || 
                                parseInt(this.opcionesProducto.opcionSeleccionada);
                if (!cantidad) {
                    Swal.fire('Advertencia', 'Selecciona una cantidad', 'warning');
                    return;
                }
                descripcionOpcion = cantidad + ' unidades';
                item = {
                    id: this.productoActual.id,
                    nombre: this.productoActual.nombre,
                    precio: precioUnitario,
                    cantidad: cantidad,
                    opcion: cantidad + ' unidades',
                    tipo: tipo,
                    foto: this.productoActual.foto
                };
            } else {
                const cantidad = this.opcionesProducto.cantidadUnidad || 1;
                descripcionOpcion = cantidad + ' unidad' + (cantidad > 1 ? 'es' : '');
                item = {
                    id: this.productoActual.id,
                    nombre: this.productoActual.nombre,
                    precio: this.precioCalculado,
                    cantidad: 1,
                    opcion: 'unidad',
                    tipo: tipo,
                    foto: this.productoActual.foto
                };
            }
            
            // Agregar al carrito en localStorage
            let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
            const index = carrito.findIndex(p => p.id === item.id && p.opcion === item.opcion);
            
            if (index !== -1) {
                carrito[index].cantidad += item.cantidad || 1;
                carrito[index].precio = parseFloat(carrito[index].precio) + parseFloat(item.precio);
            } else {
                carrito.push(item);
            }
            
            localStorage.setItem('carrito', JSON.stringify(carrito));
            this.actualizarCarrito();
            this.actualizarContadorCarrito();
            
            Swal.fire({
                icon: 'success',
                title: '¡Agregado al carrito!',
                html: `
                    <div class="text-start">
                        <strong>${this.productoActual.nombre}</strong><br>
                        <span class="text-muted">${descripcionOpcion}</span>
                    </div>
                `,
                timer: 2000,
                showConfirmButton: false
            });
            
            this.cerrarModal();
        },
        actualizarCarrito() {
            this.carrito = JSON.parse(localStorage.getItem('carrito')) || [];
        },
        actualizarContadorCarrito() {
            const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
            const total = carrito.reduce((sum, item) => sum + (item.cantidad || 1), 0);
            const badges = document.querySelectorAll('#contadorCarrito, #contadorCarritoMobile');
            badges.forEach(badge => {
                if (badge) {
                    badge.textContent = total;
                    badge.style.display = total > 0 ? 'inline-block' : 'none';
                }
            });
        },
        cerrarModal() {
            this.mostrarModal = false;
            this.productoActual = null;
            this.opcionesProducto = {
                tipo: null,
                opcionSeleccionada: null,
                cantidadPersonalizada: null,
                cantidadUnidad: 1,
                cantidadVasitos: 1,
                tipoCheese: 'kilo'
            };
        },
        obtenerOpcionesPorCategoria(categoriaId) {
            const configuraciones = {
                8: {
                    opciones: [
                        { valor: 50, label: '50 und.' },
                        { valor: 100, label: '100 und.' },
                        { valor: 200, label: '200 und.' }
                    ],
                    defecto: 50
                },
                13: {
                    opciones: [
                        { valor: 25, label: '25 und.' },
                        { valor: 50, label: '50 und.' },
                        { valor: 100, label: '100 und.' }
                    ],
                    defecto: 50
                },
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
        },
        formatearPrecio(precio) {
            return new Intl.NumberFormat('es-PE', {
                style: 'currency',
                currency: 'PEN'
            }).format(precio);
        },
        obtenerImagenUrl(foto) {
            if (!foto) return '/images/placeholder.png';
            const timestamp = new Date().getTime();
            return `/uploads/productos/${foto}?v=${timestamp}`;
        }
    },
    watch: {
        'opcionesProducto.opcionSeleccionada'() {
            this.calcularPrecio();
        },
        'opcionesProducto.cantidadPersonalizada'() {
            this.calcularPrecio();
        },
        'opcionesProducto.cantidadUnidad'() {
            this.calcularPrecio();
        },
        'opcionesProducto.cantidadVasitos'() {
            this.calcularPrecio();
        },
        'opcionesProducto.tipoCheese'() {
            this.calcularPrecio();
        }
    }
}).mount('#app');

