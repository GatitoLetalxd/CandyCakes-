const { createApp } = Vue;

createApp({
    data() {
        return {
            clientes: [],
            clientesFiltrados: [],
            busqueda: '',
            cargando: false,
            mostrarModal: false,
            modoEdicion: false,
            guardando: false,
            consultandoReniec: false,
            ordenActual: { campo: 'id', direccion: 'asc' },
            paginaActual: 1,
            itemsPorPagina: 10,
            formulario: {
                id: null,
                dni: '',
                nombres: '',
                apellidoPaterno: '',
                apellidoMaterno: '',
                telefono: '',
                email: ''
            },
            errores: {}
        }
    },
    computed: {
        totalPaginas() {
            return Math.ceil(this.clientesFiltrados.length / this.itemsPorPagina);
        },
        clientesPaginados() {
            const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
            const fin = inicio + this.itemsPorPagina;
            return this.clientesFiltrados.slice(inicio, fin);
        }
    },
    mounted() {
        this.cargarClientes();
    },
    methods: {
        async cargarClientes() {
            this.cargando = true;
            try {
                const response = await fetch('/clientes/api/listar');
                if (response.ok) {
                    this.clientes = await response.json();
                    this.filtrarClientes();
                } else {
                    this.mostrarError('Error al cargar los clientes');
                }
            } catch (error) {
                console.error('Error:', error);
                this.mostrarError('Error de conexión al cargar clientes');
            } finally {
                this.cargando = false;
            }
        },
        filtrarClientes() {
            if (!this.busqueda.trim()) {
                this.clientesFiltrados = [...this.clientes];
            } else {
                const busquedaLower = this.busqueda.toLowerCase();
                this.clientesFiltrados = this.clientes.filter(cliente => {
                    return (
                        cliente.dni.includes(busquedaLower) ||
                        cliente.nombres.toLowerCase().includes(busquedaLower) ||
                        (cliente.apellidoPaterno && cliente.apellidoPaterno.toLowerCase().includes(busquedaLower)) ||
                        (cliente.apellidoMaterno && cliente.apellidoMaterno.toLowerCase().includes(busquedaLower)) ||
                        (cliente.telefono && cliente.telefono.includes(busquedaLower)) ||
                        (cliente.email && cliente.email.toLowerCase().includes(busquedaLower))
                    );
                });
            }
            this.ordenarClientes();
            this.paginaActual = 1;
        },
        ordenarPor(campo) {
            if (this.ordenActual.campo === campo) {
                this.ordenActual.direccion = this.ordenActual.direccion === 'asc' ? 'desc' : 'asc';
            } else {
                this.ordenActual.campo = campo;
                this.ordenActual.direccion = 'asc';
            }
            this.ordenarClientes();
        },
        ordenarClientes() {
            this.clientesFiltrados.sort((a, b) => {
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
        obtenerApellidos(cliente) {
            const apellidos = [];
            if (cliente.apellidoPaterno) apellidos.push(cliente.apellidoPaterno);
            if (cliente.apellidoMaterno) apellidos.push(cliente.apellidoMaterno);
            return apellidos.join(' ') || '-';
        },
        abrirModalNuevo() {
            this.modoEdicion = false;
            this.formulario = {
                id: null,
                dni: '',
                nombres: '',
                apellidoPaterno: '',
                apellidoMaterno: '',
                telefono: '',
                email: ''
            };
            this.errores = {};
            this.mostrarModal = true;
        },
        editarCliente(cliente) {
            this.modoEdicion = true;
            this.formulario = {
                id: cliente.id,
                dni: cliente.dni,
                nombres: cliente.nombres,
                apellidoPaterno: cliente.apellidoPaterno || '',
                apellidoMaterno: cliente.apellidoMaterno || '',
                telefono: cliente.telefono || '',
                email: cliente.email || ''
            };
            this.errores = {};
            this.mostrarModal = true;
        },
        cerrarModal() {
            this.mostrarModal = false;
            this.formulario = {
                id: null,
                dni: '',
                nombres: '',
                apellidoPaterno: '',
                apellidoMaterno: '',
                telefono: '',
                email: ''
            };
            this.errores = {};
        },
        async consultarReniec() {
            const dni = this.formulario.dni.trim();
            
            if (!dni || dni.length !== 8) {
                Swal.fire({
                    icon: 'warning',
                    title: 'DNI inválido',
                    text: 'Por favor ingrese un DNI de 8 dígitos'
                });
                return;
            }

            this.consultandoReniec = true;

            try {
                const response = await fetch(`/clientes/api/reniec/consultar?dni=${dni}`);
                const result = await response.json();

                if (result.success && result.data) {
                    const data = result.data;
                    
                    if (data.nombres) {
                        this.formulario.nombres = data.nombres;
                    }
                    if (data.apellidoPaterno) {
                        this.formulario.apellidoPaterno = data.apellidoPaterno;
                    }
                    if (data.apellidoMaterno) {
                        this.formulario.apellidoMaterno = data.apellidoMaterno;
                    }
                    if (data.nombreCompleto && !data.nombres) {
                        const partes = data.nombreCompleto.split(' ');
                        if (partes.length >= 2) {
                            this.formulario.nombres = partes[0];
                            this.formulario.apellidoPaterno = partes[1];
                            if (partes.length >= 3) {
                                this.formulario.apellidoMaterno = partes.slice(2).join(' ');
                            }
                        } else {
                            this.formulario.nombres = data.nombreCompleto;
                        }
                    }

                    Swal.fire({
                        icon: 'success',
                        title: 'Datos obtenidos',
                        text: 'Los datos de RENIEC se han cargado correctamente',
                        timer: 2000,
                        showConfirmButton: false
                    });
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'No se encontraron datos',
                        text: result.message || 'No se encontraron datos para este DNI en RENIEC'
                    });
                }
            } catch (error) {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'No se pudo consultar RENIEC: ' + error.message
                });
            } finally {
                this.consultandoReniec = false;
            }
        },
        async guardarCliente() {
            // Validar formulario
            this.errores = {};
            
            if (!this.formulario.dni || this.formulario.dni.length !== 8) {
                this.errores.dni = 'El DNI debe tener 8 dígitos';
                return;
            }

            if (!this.formulario.nombres || this.formulario.nombres.trim().length < 2) {
                this.errores.nombres = 'Los nombres son obligatorios y deben tener al menos 2 caracteres';
                return;
            }

            this.guardando = true;

            try {
                const data = {
                    id: this.formulario.id ? parseInt(this.formulario.id) : null,
                    dni: this.formulario.dni.trim(),
                    nombres: this.formulario.nombres.trim(),
                    apellidoPaterno: this.formulario.apellidoPaterno.trim() || null,
                    apellidoMaterno: this.formulario.apellidoMaterno.trim() || null,
                    telefono: this.formulario.telefono.trim() || null,
                    email: this.formulario.email.trim() || null
                };

                const response = await fetch('/clientes/api/guardar', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });

                if (response.ok) {
                    const clienteGuardado = await response.json();
                    this.cerrarModal();
                    Swal.fire({
                        icon: 'success',
                        title: this.modoEdicion ? 'Cliente actualizado' : 'Cliente creado',
                        text: 'Los datos se guardaron correctamente',
                        timer: 2000,
                        showConfirmButton: false
                    });
                    this.cargarClientes();
                } else {
                    const responseData = await response.json();
                    
                    if (typeof responseData === 'object' && !Array.isArray(responseData) && responseData !== null) {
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
                    } else {
                        Swal.fire({
                            icon: 'error',
                            title: 'Error inesperado',
                            text: 'No se pudo guardar el cliente. Intente nuevamente.'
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
        async cambiarEstado(cliente) {
            try {
                const response = await fetch(`/clientes/api/cambiar-estado/${cliente.id}`, {
                    method: 'POST'
                });
                if (response.ok) {
                    this.mostrarExito('El estado ha sido cambiado.');
                    this.cargarClientes();
                } else {
                    this.mostrarError('No se pudo cambiar el estado.');
                }
            } catch (error) {
                this.mostrarError('Error de conexión.');
            }
        },
        eliminarCliente(cliente) {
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
                        const response = await fetch(`/clientes/api/eliminar/${cliente.id}`, {
                            method: 'DELETE'
                        });
                        if (response.ok) {
                            this.mostrarExito('El cliente ha sido eliminado.');
                            this.cargarClientes();
                        } else {
                            this.mostrarError('No se pudo eliminar el cliente.');
                        }
                    } catch (error) {
                        this.mostrarError('Error de conexión.');
                    }
                }
            });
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
        clientesFiltrados() {
            // Actualizar la paginación cuando cambian los clientes filtrados
            if (this.paginaActual > this.totalPaginas && this.totalPaginas > 0) {
                this.paginaActual = this.totalPaginas;
            }
        }
    }
}).mount('#app');

