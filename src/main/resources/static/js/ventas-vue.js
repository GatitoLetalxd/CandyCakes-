const { createApp } = Vue;

createApp({
    data() {
        return {
            carrito: [],
            formulario: {
                clienteNombre: '',
                clienteTelefono: '',
                clienteEmail: '',
                direccionEntrega: '',
                metodoPago: '',
                observaciones: ''
            },
            guardando: false,
            mostrarConfirmacion: false,
            numeroVenta: null
        }
    },
    computed: {
        carritoVacio() {
            return this.carrito.length === 0;
        },
        subtotal() {
            return this.carrito.reduce((total, producto) => {
                return total + (parseFloat(producto.precio) * (producto.cantidad || 1));
            }, 0);
        },
        envio() {
            return this.subtotal > 50 ? 0 : 5;
        },
        total() {
            return this.subtotal + this.envio;
        },
        formularioValido() {
            return this.formulario.clienteNombre.trim() && 
                   this.formulario.clienteTelefono.trim() && 
                   this.formulario.metodoPago;
        }
    },
    mounted() {
        this.cargarCarrito();
        this.validarCarrito();
    },
    methods: {
        cargarCarrito() {
            this.carrito = JSON.parse(localStorage.getItem('carrito')) || [];
        },
        validarCarrito() {
            if (this.carrito.length === 0) {
                setTimeout(() => {
                    window.location.href = '/catalogo';
                }, 2000);
            }
        },
        obtenerTextoOpcion(producto) {
            if (producto.tipo === 'torta') {
                switch (producto.opcion) {
                    case '3/4': return 'Tamaño: 3/4 kilo';
                    case '1/2': return 'Tamaño: 1/2 kilo';
                    case '1': return 'Tamaño: 1 kilo';
                    default: return 'Tamaño: 1 kilo';
                }
            } else if (producto.tipo === 'bocaditos') {
                return `Cantidad: ${producto.opcion || producto.cantidad} unidades`;
            } else if (producto.tipo === 'cantidad') {
                return `Cantidad: ${producto.cantidad} unidades`;
            } else {
                return 'Producto individual';
            }
        },
        obtenerImagenUrl(foto) {
            if (!foto) return '/images/placeholder.png';
            return `/uploads/productos/${foto}`;
        },
        async procesarVenta() {
            if (!this.formularioValido) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Formulario incompleto',
                    text: 'Por favor completa todos los campos obligatorios'
                });
                return;
            }
            
            if (this.subtotal < 30) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Monto mínimo no alcanzado',
                    text: 'El monto mínimo para realizar un pedido es de S/ 30.00. Por favor, agrega más productos a tu carrito.'
                });
                return;
            }
            
            this.guardando = true;
            
            try {
                const ventaData = {
                    clienteNombre: this.formulario.clienteNombre.trim(),
                    clienteTelefono: this.formulario.clienteTelefono.trim(),
                    clienteEmail: this.formulario.clienteEmail.trim(),
                    direccionEntrega: this.formulario.direccionEntrega.trim(),
                    metodoPago: this.formulario.metodoPago,
                    observaciones: this.formulario.observaciones.trim(),
                    costoEnvio: this.envio,
                    carrito: this.carrito.map(producto => ({
                        id: parseInt(producto.id),
                        nombre: producto.nombre,
                        cantidad: producto.cantidad || 1,
                        precio: parseFloat(producto.precio),
                        opcion: producto.opcion || '',
                        tipo: producto.tipo || 'unidad'
                    }))
                };
                
                const response = await fetch('/api/ventas/procesar', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(ventaData)
                });
                
                const result = await response.json();
                
                if (result.success) {
                    this.numeroVenta = result.numeroVenta;
                    this.mostrarConfirmacion = true;
                    
                    // Limpiar carrito
                    localStorage.removeItem('carrito');
                    this.carrito = [];
                    
                    // Limpiar formulario
                    this.formulario = {
                        clienteNombre: '',
                        clienteTelefono: '',
                        clienteEmail: '',
                        direccionEntrega: '',
                        metodoPago: '',
                        observaciones: ''
                    };
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Error al procesar venta',
                        text: result.message || 'No se pudo procesar la venta. Intenta nuevamente.'
                    });
                }
            } catch (error) {
                console.error('Error al procesar venta:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Error de conexión',
                    text: 'No se pudo conectar con el servidor. Verifica tu conexión.'
                });
            } finally {
                this.guardando = false;
            }
        },
        formatearPrecio(precio) {
            return new Intl.NumberFormat('es-PE', {
                style: 'currency',
                currency: 'PEN'
            }).format(precio);
        },
        cerrarConfirmacion() {
            this.mostrarConfirmacion = false;
            window.location.href = '/catalogo';
        }
    }
}).mount('#app');

