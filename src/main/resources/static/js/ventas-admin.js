document.addEventListener('DOMContentLoaded', function() {
    let tablaVentas;
    let ventaActual = null;

    // Inicializar DataTable
    inicializarTabla();
    
    // Cargar estadísticas
    cargarEstadisticas();
    
    // Configurar event listeners
    configurarEventListeners();

    function inicializarTabla() {
    tablaVentas = $('#tablaVentas').DataTable({
        responsive: true,
        language: {
            decimal: "",
            emptyTable: "No hay datos disponibles en la tabla",
            info: "Mostrando _START_ a _END_ de _TOTAL_ registros",
            infoEmpty: "Mostrando 0 a 0 de 0 registros",
            infoFiltered: "(filtrado de _MAX_ registros totales)",
            infoPostFix: "",
            thousands: ",",
            lengthMenu: "Mostrar _MENU_ registros",
            loadingRecords: "Cargando...",
            processing: "Procesando...",
            search: "Buscar:",
            zeroRecords: "No se encontraron registros coincidentes",
            paginate: {
                first: "Primero",
                last: "Último",
                next: "Siguiente",
                previous: "Anterior"
            },
            aria: {
                sortAscending: ": activar para ordenar la columna de manera ascendente",
                sortDescending: ": activar para ordenar la columna de manera descendente"
            }
        },
        ajax: {
            url: '/api/ventas',
            type: 'GET',
            dataSrc: function(json) {
                console.log('=== DATOS RECIBIDOS ===');
                console.log('Success:', json.success);
                console.log('Total registros:', json.recordsTotal);
                console.log('Ventas recibidas:', json.content ? json.content.length : 0);
                
                // Verificar que tenemos datos
                if (json.success && json.content && Array.isArray(json.content)) {
                    console.log('✓ Retornando', json.content.length, 'ventas');
                    json.content.forEach((venta, i) => {
                        console.log(`  ${i+1}. ${venta.numeroVenta} - ${venta.clienteNombre}`);
                    });
                    return json.content;
                } else {
                    console.error('✗ No hay datos válidos en la respuesta');
                    console.error('JSON recibido:', json);
                    return [];
                }
            },
            error: function(xhr, error, thrown) {
                console.error('=== ERROR EN LA PETICIÓN ===');
                console.error('Status:', xhr.status);
                console.error('Error:', error);
                console.error('Response:', xhr.responseText);
                
                Swal.fire({
                    icon: 'error',
                    title: 'Error al cargar ventas',
                    text: 'No se pudieron cargar las ventas. Por favor, recarga la página.',
                    confirmButtonText: 'Recargar',
                    confirmButtonColor: '#3085d6'
                }).then((result) => {
                    if (result.isConfirmed) {
                        location.reload();
                    }
                });
            }
        },
        columns: [
            { 
                data: 'numeroVenta',
                render: function(data, type, row) {
                    return `<span class="badge bg-primary">${data || 'N/A'}</span>`;
                }
            },
            { 
                data: 'clienteNombre',
                render: function(data, type, row) {
                    return data || '<span class="text-muted">Sin nombre</span>';
                }
            },
            { 
                data: 'clienteTelefono',
                render: function(data, type, row) {
                    return data || '<span class="text-muted">Sin teléfono</span>';
                }
            },
            { 
                data: 'fechaVenta',
                render: function(data, type, row) {
                    if (data) {
                        const fecha = new Date(data);
                        return fecha.toLocaleDateString('es-ES') + ' ' + fecha.toLocaleTimeString('es-ES', {hour: '2-digit', minute: '2-digit'});
                    }
                    return '-';
                }
            },
            { 
                data: 'total',
                render: function(data, type, row) {
                    return `S/ ${parseFloat(data || 0).toFixed(2)}`;
                }
            },
            { 
                data: 'estado',
                render: function(data, type, row) {
                    const clases = {
                        'PENDIENTE': 'bg-warning',
                        'CONFIRMADA': 'bg-info',
                        'EN_PREPARACION': 'bg-primary',
                        'ENVIADA': 'bg-secondary',
                        'ENTREGADA': 'bg-success',
                        'CANCELADA': 'bg-danger'
                    };
                    return `<span class="badge ${clases[data] || 'bg-secondary'}">${data || 'N/A'}</span>`;
                }
            },
            { 
                data: 'metodoPago',
                render: function(data, type, row) {
                    const iconos = {
                        'EFECTIVO': 'fas fa-money-bill-wave',
                        'TRANSFERENCIA': 'fas fa-university',
                        'YAPE': 'fas fa-mobile-alt',
                        'PLIN': 'fas fa-mobile-alt',
                        'PENDIENTE': 'fas fa-clock'
                    };
                    const icono = iconos[data] || 'fas fa-question';
                    const texto = data || 'PENDIENTE';
                    return `<i class="${icono} me-1"></i>${texto}`;
                }
            },
            {
                data: 'id',
                orderable: false,
                render: function(data, type, row) {
                    return `
                        <div class="btn-group" role="group">
                            <button class="btn btn-sm btn-outline-primary" onclick="verDetalleVenta(${data})" title="Ver detalles">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-warning" onclick="cambiarEstado(${data})" title="Cambiar estado">
                                <i class="fas fa-edit"></i>
                            </button>
                        </div>
                    `;
                }
            }
        ],
        order: [[3, 'desc']], // Ordenar por fecha descendente
        pageLength: 10,
        lengthMenu: [[5, 10, 25, 50, -1], [5, 10, 25, 50, "Todos"]],
        // Opciones adicionales para debugging
        processing: true,
        serverSide: false
    });

    // Configurar búsqueda personalizada
    $('#customSearch').on('keyup', function() {
        tablaVentas.search(this.value).draw();
    });
}

    function configurarEventListeners() {
        // Filtros
        $('#filtroEstado').on('change', function() {
            aplicarFiltros();
        });

        $('#filtroMetodoPago').on('change', function() {
            aplicarFiltros();
        });

        $('#btnLimpiarFiltros').on('click', function() {
            $('#filtroEstado').val('');
            $('#filtroMetodoPago').val('');
            $('#customSearch').val('');
            tablaVentas.search('').draw();
        });

        // Modal cambiar estado (desde el modal de detalles)
        $('#btnCambiarEstadoModal').on('click', function() {
            if (ventaActual) {
                cambiarEstado(ventaActual.id);
            }
        });

        // Modal cambiar estado
        $('#btnGuardarEstado').on('click', function() {
            guardarCambioEstado();
        });

        // Modal editar detalles
        $('#btnEditarDetalles').on('click', function() {
            if (ventaActual) {
                abrirModalEditarVenta(ventaActual);
            }
        });

        // Guardar edición
        $('#btnGuardarEdicion').on('click', function() {
            guardarEdicionVenta();
        });
    }

    function aplicarFiltros() {
        let filtros = [];
        
        const estado = $('#filtroEstado').val();
        const metodoPago = $('#filtroMetodoPago').val();
        
        if (estado) {
            filtros.push(`estado:${estado}`);
        }
        
        if (metodoPago) {
            filtros.push(`metodoPago:${metodoPago}`);
        }
        
        // Aplicar filtros a la tabla
        tablaVentas.column(5).search(estado || ''); // Columna estado
        tablaVentas.column(6).search(metodoPago || ''); // Columna método de pago
        tablaVentas.draw();
    }

    async function cargarEstadisticas() {
        try {
            const response = await fetch('/api/ventas/estadisticas');
            const stats = await response.json();
            
            $('#totalVentas').text(stats.totalVentas);
            $('#ventasDelDia').text(stats.ventasDelDia ? stats.ventasDelDia.length : 0);
            $('#ventasPendientes').text(stats.ventasPendientes);
            
            const totalIngresos = stats.totalIngresos ? parseFloat(stats.totalIngresos).toFixed(2) : '0.00';
            $('#totalIngresos').text(`S/ ${totalIngresos}`);
            
        } catch (error) {
            console.error('Error al cargar estadísticas:', error);
        }
    }

    // Funciones globales para los botones
    window.verDetalleVenta = async function(id) {
        try {
            const response = await fetch(`/api/ventas/${id}`);
            const venta = await response.json();
            
            ventaActual = venta;
            
            // Llenar información del cliente
            $('#detalleClienteNombre').text(venta.clienteNombre || 'Sin nombre');
            $('#detalleClienteTelefono').text(venta.clienteTelefono || 'Sin teléfono');
            $('#detalleClienteEmail').text(venta.clienteEmail || 'Sin email');
            $('#detalleDireccionEntrega').text(venta.direccionEntrega || 'Sin dirección');
            
            // Llenar información de la venta
            $('#detalleNumeroVenta').text(venta.numeroVenta);
            const fecha = new Date(venta.fechaVenta);
            $('#detalleFechaVenta').text(fecha.toLocaleString('es-ES'));
            $('#detalleEstado').html(`<span class="badge bg-${obtenerColorEstado(venta.estado)}">${venta.estado}</span>`);
            $('#detalleMetodoPago').text(venta.metodoPago || 'No especificado');
            
            // Mostrar comprobante de pago
            if (venta.comprobantePago) {
                $('#detalleComprobante').html(`
                    <a href="/comprobantes/${venta.comprobantePago}" target="_blank" class="btn btn-sm btn-success">
                        <i class="fas fa-image me-1"></i>Ver Comprobante
                    </a>
                `);
            } else {
                $('#detalleComprobante').html('<span class="text-muted">Sin comprobante</span>');
            }
            
            // Llenar productos
            llenarDetalleProductos(venta.detalles || []);
            
            // Llenar totales
            $('#detalleSubtotal').text(`S/ ${parseFloat(venta.subtotal).toFixed(2)}`);
            $('#detalleEnvio').text(`S/ ${parseFloat(venta.costoEnvio || 0).toFixed(2)}`);
            $('#detalleTotal').text(`S/ ${parseFloat(venta.total).toFixed(2)}`);
            
            // Observaciones
            const observaciones = venta.observaciones || 'Sin observaciones';
            $('#textoObservaciones').text(observaciones);
            
            $('#modalDetalleVenta').modal('show');
            
        } catch (error) {
            console.error('Error al cargar detalles:', error);
            Swal.fire('Error', 'No se pudieron cargar los detalles de la venta', 'error');
        }
    };

    function llenarDetalleProductos(detalles) {
        const tbody = $('#detalleProductos');
        tbody.empty();
        
        detalles.forEach(detalle => {
            const fotoUrl = detalle.producto.foto ? `/uploads/productos/${detalle.producto.foto}` : '/images/placeholder.png';
            const opcionTexto = obtenerTextoOpcion(detalle);
            
            const row = `
                <tr>
                    <td>
                        <div class="d-flex align-items-center">
                            <img src="${fotoUrl}" alt="${detalle.producto.nombre}" class="img-thumbnail me-2" style="width: 40px; height: 40px; object-fit: cover;">
                            <span>${detalle.producto.nombre}</span>
                        </div>
                    </td>
                    <td>${opcionTexto}</td>
                    <td>${detalle.cantidad}</td>
                    <td>S/ ${parseFloat(detalle.precioUnitario).toFixed(2)}</td>
                    <td>S/ ${parseFloat(detalle.subtotal).toFixed(2)}</td>
                </tr>
            `;
            tbody.append(row);
        });
    }

    function obtenerTextoOpcion(detalle) {
        if (detalle.tipoProducto === 'torta') {
            switch (detalle.opcionSeleccionada) {
                case '3/4':
                    return '3/4 kilo';
                case '1/2':
                    return '1/2 kilo';
                case '1':
                    return '1 kilo';
                default:
                    return '1 kilo';
            }
        } else if (detalle.tipoProducto === 'bocaditos') {
            switch (detalle.opcionSeleccionada) {
                case '50':
                    return '50 unidades';
                case '100':
                    return '100 unidades';
                case '200':
                    return '200 unidades';
                default:
                    return '100 unidades';
            }
        } else {
            return 'Individual';
        }
    }

    function obtenerColorEstado(estado) {
        const colores = {
            'PENDIENTE': 'warning',
            'CONFIRMADA': 'info',
            'EN_PREPARACION': 'primary',
            'ENVIADA': 'secondary',
            'ENTREGADA': 'success',
            'CANCELADA': 'danger'
        };
        return colores[estado] || 'secondary';
    }

    window.cambiarEstado = function(id) {
        ventaActual = { id: id };
        $('#ventaIdEstado').val(id);
        $('#nuevoEstado').val('');
        $('#modalCambiarEstado').modal('show');
    };

    async function guardarCambioEstado() {
        const ventaId = $('#ventaIdEstado').val();
        const nuevoEstado = $('#nuevoEstado').val();
        
        if (!nuevoEstado) {
            Swal.fire('Advertencia', 'Por favor selecciona un estado', 'warning');
            return;
        }
        
        try {
            const response = await fetch(`/api/ventas/${ventaId}/estado`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ estado: nuevoEstado })
            });
            
            const result = await response.json();
            
            if (result.success) {
                Swal.fire('Éxito', 'Estado actualizado correctamente', 'success');
                $('#modalCambiarEstado').modal('hide');
                tablaVentas.ajax.reload();
                cargarEstadisticas();
            } else {
                Swal.fire('Error', result.message, 'error');
            }
            
        } catch (error) {
            console.error('Error al cambiar estado:', error);
            Swal.fire('Error', 'No se pudo cambiar el estado', 'error');
        }
    }

    // Función para consultar DNI en RENIEC
    window.consultarDni = async function(dni) {
        if (!dni || dni.length !== 8) {
            Swal.fire('Advertencia', 'Ingrese un DNI válido de 8 dígitos', 'warning');
            return null;
        }

        try {
            const response = await fetch(`/api/reniec/consultar-dni?dni=${dni}`);
            const result = await response.json();

            if (result.success && result.data) {
                return result.data;
            } else {
                Swal.fire('Información', result.message || 'No se encontraron datos para este DNI', 'info');
                return null;
            }

        } catch (error) {
            console.error('Error al consultar RENIEC:', error);
            Swal.fire('Error', 'No se pudo consultar RENIEC', 'error');
            return null;
        }
    };

    // Función para autocompletar datos del cliente
    window.consultarYAutocompletar = async function(dniInput, nombreInput, emailInput, telefonoInput) {
        const dni = dniInput.value.trim();
        
        if (!dni || dni.length !== 8) {
            return;
        }

        // Mostrar loading
        nombreInput.value = 'Consultando...';
        nombreInput.disabled = true;

        const datos = await consultarDni(dni);

        if (datos) {
            // Autocompletar nombre completo
            const nombreCompleto = `${datos.nombreCompleto || ''} ${datos.apellidosCompletos || ''}`.trim();
            nombreInput.value = nombreCompleto;

            // Habilitar campos para edición
            nombreInput.disabled = false;
            emailInput.disabled = false;
            telefonoInput.disabled = false;

            // Mostrar mensaje de éxito
            Swal.fire('Éxito', 'Datos obtenidos de RENIEC correctamente', 'success');
        } else {
            nombreInput.value = '';
            nombreInput.disabled = false;
        }
    };

    // Abrir modal de nueva venta
    window.abrirModalNuevaVenta = function() {
        // Limpiar formulario
        document.getElementById('formNuevaVenta').reset();
        document.getElementById('costoEnvioNuevo').value = '5.00';
        document.getElementById('metodoPagoNuevo').value = 'EFECTIVO';
        
        // Mostrar modal
        $('#modalNuevaVenta').modal('show');
    };

    // Consultar DNI en el modal
    window.consultarDniNuevo = async function() {
        const dniInput = document.getElementById('dniCliente');
        const nombreInput = document.getElementById('nombreCliente');
        const emailInput = document.getElementById('emailCliente');
        const telefonoInput = document.getElementById('telefonoCliente');

        const dni = dniInput.value.trim();
        
        if (!dni || dni.length !== 8) {
            Swal.fire('Advertencia', 'Por favor ingrese un DNI válido de 8 dígitos', 'warning');
            return;
        }

        // Mostrar loading
        nombreInput.value = 'Consultando...';
        nombreInput.disabled = true;
        emailInput.disabled = true;
        telefonoInput.disabled = true;

        try {
            const datos = await consultarDni(dni);

            if (datos) {
                // Autocompletar nombre completo
                const nombreCompleto = `${datos.nombreCompleto || ''} ${datos.apellidosCompletos || ''}`.trim();
                nombreInput.value = nombreCompleto;

                // Habilitar campos para edición manual
                nombreInput.disabled = false;
                emailInput.disabled = false;
                telefonoInput.disabled = false;

                // Mostrar mensaje de éxito
                Swal.fire('Éxito', 'Datos obtenidos de RENIEC correctamente', 'success');
            } else {
                nombreInput.value = '';
                nombreInput.disabled = false;
                emailInput.disabled = false;
                telefonoInput.disabled = false;
            }

        } catch (error) {
            console.error('Error al consultar:', error);
            nombreInput.value = '';
            nombreInput.disabled = false;
            emailInput.disabled = false;
            telefonoInput.disabled = false;
        }
    };

    // Guardar venta manual
    window.guardarVentaManual = async function() {
        const nombre = document.getElementById('nombreCliente').value;
        const telefono = document.getElementById('telefonoCliente').value;
        const email = document.getElementById('emailCliente').value;
        const direccion = document.getElementById('direccionCliente').value;
        const metodoPago = document.getElementById('metodoPagoNuevo').value;
        const costoEnvio = parseFloat(document.getElementById('costoEnvioNuevo').value) || 0;
        const observaciones = document.getElementById('observacionesNuevo').value;

        // Validar campos requeridos
        if (!nombre || !telefono) {
            Swal.fire('Advertencia', 'Por favor complete los campos requeridos', 'warning');
            return;
        }

        try {
            const ventaData = {
                clienteNombre: nombre,
                clienteTelefono: telefono,
                clienteEmail: email || '',
                direccionEntrega: direccion || '',
                metodoPago: metodoPago,
                observaciones: observaciones || '',
                costoEnvio: costoEnvio,
                carrito: [] // Sin productos por ahora
            };

            const response = await fetch('/api/ventas/procesar', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(ventaData)
            });

            const result = await response.json();

            if (result.success) {
                Swal.fire('Éxito', 'Venta creada correctamente', 'success');
                $('#modalNuevaVenta').modal('hide');
                tablaVentas.ajax.reload();
                cargarEstadisticas();
            } else {
                Swal.fire('Error', result.message || 'No se pudo crear la venta', 'error');
            }

        } catch (error) {
            console.error('Error al guardar venta:', error);
            Swal.fire('Error', 'No se pudo guardar la venta', 'error');
        }
    };

    // Abrir modal para editar venta
    function abrirModalEditarVenta(venta) {
        // Llenar formulario con datos actuales
        $('#editarVentaId').val(venta.id);
        $('#editarClienteNombre').val(venta.clienteNombre || '');
        $('#editarClienteTelefono').val(venta.clienteTelefono || '');
        $('#editarClienteEmail').val(venta.clienteEmail || '');
        $('#editarDireccion').val(venta.direccionEntrega || '');
        $('#editarMetodoPago').val(venta.metodoPago || 'PENDIENTE');
        $('#editarCostoEnvio').val(parseFloat(venta.costoEnvio || 0).toFixed(2));
        $('#editarObservaciones').val(venta.observaciones || '');
        
        // Mostrar comprobante actual si existe
        if (venta.comprobantePago) {
            $('#vistaComprobantePrevio').show();
            $('#imgComprobantePrevio').attr('src', '/comprobantes/' + venta.comprobantePago);
        } else {
            $('#vistaComprobantePrevio').hide();
        }
        
        // Limpiar input de archivo
        $('#editarComprobante').val('');
        
        // Cerrar modal de detalles y abrir modal de edición
        $('#modalDetalleVenta').modal('hide');
        $('#modalEditarVenta').modal('show');
    }

    // Guardar edición de venta
    async function guardarEdicionVenta() {
        const ventaId = $('#editarVentaId').val();
        
        const ventaData = {
            clienteNombre: $('#editarClienteNombre').val(),
            clienteTelefono: $('#editarClienteTelefono').val(),
            clienteEmail: $('#editarClienteEmail').val(),
            direccionEntrega: $('#editarDireccion').val(),
            metodoPago: $('#editarMetodoPago').val(),
            costoEnvio: parseFloat($('#editarCostoEnvio').val()) || 0,
            observaciones: $('#editarObservaciones').val()
        };
        
        try {
            // Actualizar datos de la venta
            const response = await fetch(`/api/ventas/${ventaId}/actualizar`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(ventaData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                // Si hay un archivo de comprobante seleccionado, subirlo
                const fileInput = document.getElementById('editarComprobante');
                if (fileInput.files && fileInput.files.length > 0) {
                    const formData = new FormData();
                    formData.append('comprobante', fileInput.files[0]);
                    
                    const uploadResponse = await fetch(`/api/ventas/${ventaId}/subir-comprobante`, {
                        method: 'POST',
                        body: formData
                    });
                    
                    const uploadResult = await uploadResponse.json();
                    
                    if (!uploadResult.success) {
                        Swal.fire('Advertencia', 'Venta actualizada pero falló la subida del comprobante: ' + uploadResult.message, 'warning');
                    } else {
                        Swal.fire('Éxito', 'Venta y comprobante actualizados correctamente', 'success');
                    }
                } else {
                    Swal.fire('Éxito', 'Venta actualizada correctamente', 'success');
                }
                
                $('#modalEditarVenta').modal('hide');
                tablaVentas.ajax.reload();
                cargarEstadisticas();
            } else {
                Swal.fire('Error', result.message || 'No se pudo actualizar la venta', 'error');
            }
            
        } catch (error) {
            console.error('Error al actualizar venta:', error);
            Swal.fire('Error', 'No se pudo actualizar la venta', 'error');
        }
    }
});
