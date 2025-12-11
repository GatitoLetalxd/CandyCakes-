const { createApp } = Vue;

createApp({
    data() {
        return {
            productos: [],
            productosFiltrados: [],
            categorias: [],
            busqueda: '',
            cargando: false,
            mostrarModal: false,
            modoEdicion: false,
            guardando: false,
            ordenActual: { campo: 'id', direccion: 'asc' },
            paginaActual: 1,
            itemsPorPagina: 10,
            formulario: {
                id: null,
                nombre: '',
                descripcion: '',
                precio: '',
                stock: '',
                stockMinimo: '',
                categoriaId: '',
                foto: null,
                fotoPreview: '/images/placeholder.png'
            },
            errores: {}
        }
    },
    computed: {
        totalPaginas() {
            return Math.ceil(this.productosFiltrados.length / this.itemsPorPagina);
        },
        productosPaginados() {
            const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
            const fin = inicio + this.itemsPorPagina;
            return this.productosFiltrados.slice(inicio, fin);
        }
    },
    mounted() {
        this.cargarProductos();
        this.cargarCategorias();
    },
    methods: {
        async cargarProductos() {
            this.cargando = true;
            try {
                const response = await fetch('/productos/api/listar');
                if (response.ok) {
                    const data = await response.json();
                    this.productos = data.data || data;
                    this.filtrarProductos();
                } else {
                    this.mostrarError('Error al cargar los productos');
                }
            } catch (error) {
                console.error('Error:', error);
                this.mostrarError('Error de conexión al cargar productos');
            } finally {
                this.cargando = false;
            }
        },
        async cargarCategorias() {
            try {
                const response = await fetch('/productos/api/categorias');
                if (response.ok) {
                    this.categorias = await response.json();
                }
            } catch (error) {
                console.error('Error al cargar categorías:', error);
            }
        },
        filtrarProductos() {
            if (!this.busqueda.trim()) {
                this.productosFiltrados = [...this.productos];
            } else {
                const busquedaLower = this.busqueda.toLowerCase();
                this.productosFiltrados = this.productos.filter(producto => {
                    return (
                        producto.nombre.toLowerCase().includes(busquedaLower) ||
                        (producto.categoria && producto.categoria.nombre.toLowerCase().includes(busquedaLower)) ||
                        producto.id.toString().includes(busquedaLower)
                    );
                });
            }
            this.ordenarProductos();
            this.paginaActual = 1;
        },
        ordenarPor(campo) {
            if (this.ordenActual.campo === campo) {
                this.ordenActual.direccion = this.ordenActual.direccion === 'asc' ? 'desc' : 'asc';
            } else {
                this.ordenActual.campo = campo;
                this.ordenActual.direccion = 'asc';
            }
            this.ordenarProductos();
        },
        ordenarProductos() {
            this.productosFiltrados.sort((a, b) => {
                let valorA = a[this.ordenActual.campo];
                let valorB = b[this.ordenActual.campo];
                
                if (valorA === null || valorA === undefined) valorA = '';
                if (valorB === null || valorB === undefined) valorB = '';
                
                if (typeof valorA === 'string') {
                    valorA = valorA.toLowerCase();
                    valorB = valorB.toLowerCase();
                }
                
                if (this.ordenActual.direccion === 'asc') {
                    return valorA > valorB ? 1 : valorA < valorB ? -1 : 0;
                } else {
                    return valorA < valorB ? 1 : valorA > valorB ? -1 : 0;
                }
            });
        },
        cambiarPagina(pagina) {
            if (pagina >= 1 && pagina <= this.totalPaginas) {
                this.paginaActual = pagina;
            }
        },
        abrirModalNuevo() {
            this.modoEdicion = false;
            this.formulario = {
                id: null,
                nombre: '',
                descripcion: '',
                precio: '',
                stock: '',
                stockMinimo: '',
                categoriaId: '',
                foto: null,
                fotoPreview: '/images/placeholder.png'
            };
            this.errores = {};
            this.mostrarModal = true;
        },
        editarProducto(producto) {
            this.modoEdicion = true;
            this.formulario = {
                id: producto.id,
                nombre: producto.nombre,
                descripcion: producto.descripcion || '',
                precio: producto.precio,
                stock: producto.stock,
                stockMinimo: producto.stockMinimo,
                categoriaId: producto.categoria ? producto.categoria.id : '',
                foto: null,
                fotoPreview: producto.foto ? `/uploads/productos/${producto.foto}?v=${new Date().getTime()}` : '/images/placeholder.png'
            };
            this.errores = {};
            this.mostrarModal = true;
        },
        cerrarModal() {
            this.mostrarModal = false;
            this.formulario = {
                id: null,
                nombre: '',
                descripcion: '',
                precio: '',
                stock: '',
                stockMinimo: '',
                categoriaId: '',
                foto: null,
                fotoPreview: '/images/placeholder.png'
            };
            this.errores = {};
        },
        onFileChange(event) {
            const file = event.target.files[0];
            if (file) {
                this.formulario.foto = file;
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.formulario.fotoPreview = e.target.result;
                };
                reader.readAsDataURL(file);
            }
        },
        async guardarProducto() {
            this.errores = {};
            
            if (!this.formulario.nombre || this.formulario.nombre.trim().length < 2) {
                this.errores.nombre = 'El nombre es obligatorio y debe tener al menos 2 caracteres';
                return;
            }
            
            if (!this.formulario.precio || parseFloat(this.formulario.precio) <= 0) {
                this.errores.precio = 'El precio debe ser mayor a 0';
                return;
            }
            
            if (!this.formulario.categoriaId) {
                this.errores.categoriaId = 'Debe seleccionar una categoría';
                return;
            }
            
            this.guardando = true;
            
            try {
                const formData = new FormData();
                
                if (this.formulario.id) formData.append('id', this.formulario.id);
                formData.append('nombre', this.formulario.nombre.trim());
                formData.append('descripcion', this.formulario.descripcion.trim() || '');
                formData.append('precio', this.formulario.precio);
                formData.append('stock', this.formulario.stock || 0);
                formData.append('stockMinimo', this.formulario.stockMinimo || 0);
                formData.append('categoriaId', this.formulario.categoriaId);
                
                if (this.formulario.foto) {
                    formData.append('foto', this.formulario.foto);
                }
                
                const response = await fetch('/productos/api/guardar', {
                    method: 'POST',
                    body: formData
                });
                
                if (response.ok) {
                    this.cerrarModal();
                    Swal.fire({
                        icon: 'success',
                        title: this.modoEdicion ? 'Producto actualizado' : 'Producto creado',
                        text: 'Los datos se guardaron correctamente',
                        timer: 2000,
                        showConfirmButton: false
                    });
                    this.cargarProductos();
                } else {
                    const responseData = await response.json();
                    if (responseData.error) {
                        Swal.fire({
                            icon: 'error',
                            title: 'Error al guardar',
                            text: responseData.error
                        });
                    } else {
                        this.errores = responseData;
                        Swal.fire({
                            icon: 'warning',
                            title: 'Error de validación',
                            text: 'Por favor corrija los errores en el formulario'
                        });
                    }
                }
            } catch (error) {
                console.error('Error de conexión:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Error de conexión',
                    text: 'No se pudo conectar con el servidor. Verifique su conexión.'
                });
            } finally {
                this.guardando = false;
            }
        },
        async cambiarEstado(producto) {
            try {
                const response = await fetch(`/productos/api/cambiar-estado/${producto.id}`, {
                    method: 'POST'
                });
                if (response.ok) {
                    this.mostrarExito('El estado ha sido cambiado.');
                    this.cargarProductos();
                } else {
                    this.mostrarError('No se pudo cambiar el estado.');
                }
            } catch (error) {
                this.mostrarError('Error de conexión.');
            }
        },
        eliminarProducto(producto) {
            Swal.fire({
                title: '¿Estás seguro?',
                text: "¡No podrás revertir esto!",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#dc3545',
                cancelButtonColor: '#6c757d',
                confirmButtonText: 'Sí, ¡eliminar!',
                cancelButtonText: 'Cancelar'
            }).then(async (result) => {
                if (result.isConfirmed) {
                    try {
                        const response = await fetch(`/productos/api/eliminar/${producto.id}`, {
                            method: 'DELETE'
                        });
                        if (response.ok) {
                            this.mostrarExito('El producto ha sido eliminado.');
                            this.cargarProductos();
                        } else {
                            this.mostrarError('No se pudo eliminar el producto.');
                        }
                    } catch (error) {
                        this.mostrarError('Error de conexión.');
                    }
                }
            });
        },
        obtenerImagenUrl(foto) {
            if (!foto) return '/images/placeholder.png';
            const timestamp = new Date().getTime();
            return `/uploads/productos/${foto}?v=${timestamp}`;
        },
        formatearPrecio(precio) {
            return new Intl.NumberFormat('es-PE', {
                style: 'currency',
                currency: 'PEN'
            }).format(precio);
        },
        mostrarExito(mensaje) {
            Swal.fire({
                icon: 'success',
                title: 'Éxito',
                text: mensaje,
                timer: 2000,
                showConfirmButton: false
            });
        },
        mostrarError(mensaje) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: mensaje
            });
        }
    },
    watch: {
        busqueda() {
            this.filtrarProductos();
        },
        productosFiltrados() {
            if (this.paginaActual > this.totalPaginas && this.totalPaginas > 0) {
                this.paginaActual = this.totalPaginas;
            }
        }
    }
}).mount('#app');

