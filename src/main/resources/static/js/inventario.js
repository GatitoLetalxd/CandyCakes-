document.addEventListener('DOMContentLoaded', function () {
    let modal;

    // DataTable para ingredientes
    const tablaIngredientes = $('#tablaIngredientes').DataTable({
        processing: true,
        ajax: {
            url: '/inventario/api/listar',
            dataSrc: 'data'
        },
        dom: 'rt<"d-flex justify-content-between"ip>',
        columns: [
            { data: 'nombre' },
            { 
                data: 'cantidadActual', 
                render: function (data, type, row) {
                    const cantidad = parseFloat(data).toFixed(3);
                    const unidad = row.unidad;
                    const bajoStock = row.cantidadActual <= row.stockMinimo;
                    const clase = bajoStock ? 'text-danger fw-bold' : 'text-success';
                    return `<span class="${clase}">${cantidad} ${unidad}</span>`;
                }
            },
            { 
                data: 'stockMinimo', 
                render: function (data, type, row) {
                    return parseFloat(data).toFixed(3) + ' ' + row.unidad;
                }
            },
            { data: 'unidad' },
            { 
                data: 'estado', 
                render: function (data) {
                    return data === 1 ? '<span class="badge bg-success">Activo</span>' : '<span class="badge bg-danger">Inactivo</span>';
                }
            },
            { data: 'proveedor' },
            {
                data: null,
                orderable: false,
                render: function (data, type, row) {
                    const estadoBtnClass = row.estado === 1 ? 'btn-warning' : 'btn-success';
                    const estadoBtnIcon = row.estado === 1 ? 'fa-toggle-off' : 'fa-toggle-on';
                    return `
                        <button class="btn btn-info btn-sm btn-editar" data-id="${row.id}" title="Editar"><i class="fas fa-edit"></i></button>
                        <button class="btn btn-primary btn-sm btn-ajustar" data-id="${row.id}" title="Ajustar Stock"><i class="fas fa-plus-minus"></i></button>
                        <button class="btn ${estadoBtnClass} btn-sm btn-estado" data-id="${row.id}" title="Activar/Desactivar"><i class="fas ${estadoBtnIcon}"></i></button>
                        <button class="btn btn-danger btn-sm btn-eliminar" data-id="${row.id}" title="Eliminar"><i class="fas fa-trash"></i></button>
                    `;
                }
            }
        ],
        responsive: true,
        createdRow: function (row, data, dataIndex) {
            // Resaltar filas con stock bajo
            if (data.cantidadActual <= data.stockMinimo) {
                $(row).addClass('table-warning');
            }
        },
        language: { url: 'https://cdn.datatables.net/plug-ins/1.13.6/i18n/es-ES.json' },
        columnDefs: [
            { responsivePriority: 1, targets: 0 }, // Nombre
            { responsivePriority: 2, targets: 6 }, // Acciones
        ]
    });

    // Evento para el campo de búsqueda personalizado
    let searchTimeout;
    $('#customSearch').on('keyup', function () {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => { tablaIngredientes.search(this.value).draw(); }, 300);
    });

    // Inicialización de Modal
    const modalElement = document.getElementById('modalIngrediente');
    if (modalElement) {
        modal = new bootstrap.Modal(modalElement);
    }

    function clearForm() {
        const formIngrediente = $('#formIngrediente')[0];
        if (formIngrediente) {
            formIngrediente.reset();
        }
        $('#ingredienteId').val('');
        $('.is-invalid').removeClass('is-invalid');
    }

    // Botón Nuevo Ingrediente
    $('#btnNuevoIngrediente').on('click', function () {
        clearForm();
        $('#modalIngredienteLabel').text('Nuevo Ingrediente');
        if (modal) modal.show();
    });

    // Botón Editar
    $('#tablaIngredientes tbody').on('click', '.btn-editar', function () {
        const id = $(this).data('id');
        fetch(`/inventario/api/${id}`)
            .then(response => {
                if (!response.ok) throw new Error('Ingrediente no encontrado.');
                return response.json();
            })
            .then(ingrediente => {
                clearForm();
                $('#modalIngredienteLabel').text('Editar Ingrediente');
                $('#ingredienteId').val(ingrediente.id);
                $('#nombre').val(ingrediente.nombre);
                $('#descripcion').val(ingrediente.descripcion);
                $('#cantidadActual').val(ingrediente.cantidadActual);
                $('#stockMinimo').val(ingrediente.stockMinimo);
                $('#unidad').val(ingrediente.unidad);
                $('#costoUnitario').val(ingrediente.costoUnitario);
                $('#proveedor').val(ingrediente.proveedor);
                if (modal) modal.show();
            })
            .catch(error => {
                showToast(error.message, 'error');
            });
    });

    // Botón Ajustar Stock
    $('#tablaIngredientes tbody').on('click', '.btn-ajustar', function () {
        const id = $(this).data('id');
        $('#ingredienteIdAjuste').val(id);
        $('#modalAjustarStock').modal('show');
    });

    // Guardar Ingrediente
    $('#btnGuardarIngrediente').on('click', function () {
        $('.is-invalid').removeClass('is-invalid');

        const id = $('#ingredienteId').val() || '';
        const nombre = $('#nombre').val();
        const descripcion = $('#descripcion').val();
        const cantidadActual = $('#cantidadActual').val();
        const stockMinimo = $('#stockMinimo').val();
        const unidad = $('#unidad').val();
        const costoUnitario = $('#costoUnitario').val();
        const proveedor = $('#proveedor').val();

        // Validaciones básicas
        if (!nombre.trim()) {
            $('#nombre').addClass('is-invalid');
            $('#nombre-error').text('El nombre es obligatorio');
            return;
        }

        if (!unidad) {
            $('#unidad').addClass('is-invalid');
            $('#unidad-error').text('La unidad es obligatoria');
            return;
        }

        if (!cantidadActual || parseFloat(cantidadActual) < 0) {
            $('#cantidadActual').addClass('is-invalid');
            $('#cantidadActual-error').text('La cantidad debe ser mayor o igual a 0');
            return;
        }

        if (!stockMinimo || parseFloat(stockMinimo) < 0) {
            $('#stockMinimo').addClass('is-invalid');
            $('#stockMinimo-error').text('El stock mínimo debe ser mayor o igual a 0');
            return;
        }

        const formData = new FormData();
        if (id) formData.append('id', id);
        formData.append('nombre', nombre);
        formData.append('descripcion', descripcion);
        formData.append('cantidadActual', cantidadActual);
        formData.append('stockMinimo', stockMinimo);
        formData.append('unidad', unidad);
        formData.append('costoUnitario', costoUnitario);
        formData.append('proveedor', proveedor);

        const url = id ? `/inventario/api/${id}` : '/inventario/api/guardar';
        const method = id ? 'PUT' : 'POST';

        fetch(url, {
            method: method,
            body: formData
        })
        .then(async response => {
            if (response.ok) {
                if (modal) modal.hide();
                const mensaje = id ? 'Ingrediente actualizado' : 'Ingrediente guardado';
                showToast(mensaje, 'success');
                tablaIngredientes.ajax.reload();
                cargarEstadisticas();
            } else {
                const errors = await response.json();
                if (errors && errors.errors) {
                    Object.keys(errors.errors).forEach(key => {
                        $(`#${key}`).addClass('is-invalid');
                        $(`#${key}-error`).text(errors.errors[key]);
                    });
                } else {
                    showToast('Error de validación: Revise los campos.', 'error');
                }
            }
        }).catch(error => {
            console.error('Error:', error);
            showToast('Error de conexión o servidor no responde.', 'error');
        });
    });

    // Ajustar Stock
    $('#btnAjustarStock').on('click', function () {
        const id = $('#ingredienteIdAjuste').val();
        const cantidad = $('#cantidadAjuste').val();
        const motivo = $('#motivoAjuste').val();

        if (!cantidad || !motivo.trim()) {
            showToast('Complete todos los campos', 'error');
            return;
        }

        fetch(`/inventario/api/${id}/ajustar-stock`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `cantidad=${cantidad}&motivo=${encodeURIComponent(motivo)}`
        })
        .then(response => {
            if (response.ok) {
                $('#modalAjustarStock').modal('hide');
                showToast('Stock ajustado correctamente', 'success');
                tablaIngredientes.ajax.reload();
                cargarEstadisticas();
            } else {
                showToast('Error al ajustar el stock', 'error');
            }
        }).catch(error => {
            showToast('Error de conexión', 'error');
        });
    });

    // Eliminar Ingrediente
    $('#tablaIngredientes tbody').on('click', '.btn-eliminar', function () {
        const id = $(this).data('id');
        Swal.fire({
            title: '¿Estás seguro?',
            text: "El ingrediente será marcado como eliminado.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc3545',
            cancelButtonText: 'Cancelar',
            confirmButtonText: 'Sí, eliminar'
        }).then(result => {
            if (result.isConfirmed) {
                fetch(`/inventario/api/${id}`, { method: 'DELETE' })
                    .then(response => {
                        if (response.ok) {
                            showToast('Ingrediente eliminado.', 'success');
                            tablaIngredientes.ajax.reload();
                            cargarEstadisticas();
                        } else {
                            showToast('No se pudo eliminar el ingrediente.', 'error');
                        }
                    }).catch(error => {
                        showToast('Error de conexión.', 'error');
                    });
            }
        });
    });

    // Cambiar Estado
    $('#tablaIngredientes tbody').on('click', '.btn-estado', function () {
        const id = $(this).data('id');
        fetch(`/inventario/api/cambiar-estado/${id}`, { method: 'PUT' })
            .then(response => {
                if (response.ok) {
                    showToast('Estado del ingrediente actualizado.', 'success');
                    tablaIngredientes.ajax.reload();
                    cargarEstadisticas();
                } else {
                    showToast('No se pudo cambiar el estado.', 'error');
                }
            }).catch(error => {
                showToast('Error de conexión.', 'error');
            });
    });

    // Ver Bajo Stock
    $('#btnVerBajoStock').on('click', function () {
        fetch('/inventario/api/bajo-stock')
            .then(response => response.json())
            .then(ingredientes => {
                if (ingredientes.length === 0) {
                    showToast('No hay ingredientes bajo stock mínimo', 'info');
                } else {
                    let mensaje = `Ingredientes bajo stock mínimo (${ingredientes.length}):\n\n`;
                    ingredientes.forEach(ing => {
                        mensaje += `• ${ing.nombre}: ${ing.cantidadActual} ${ing.unidad} (mínimo: ${ing.stockMinimo} ${ing.unidad})\n`;
                    });
                    Swal.fire({
                        title: 'Ingredientes Bajo Stock',
                        text: mensaje,
                        icon: 'warning',
                        confirmButtonText: 'Entendido'
                    });
                }
            })
            .catch(error => {
                showToast('Error al cargar ingredientes bajo stock', 'error');
            });
    });

    // Ver Estadísticas
    $('#btnEstadisticas').on('click', function () {
        fetch('/inventario/api/estadisticas')
            .then(response => response.json())
            .then(estadisticas => {
                let contenido = `
                    <div class="row">
                        <div class="col-md-6">
                            <h6>Resumen General</h6>
                            <ul class="list-group list-group-flush">
                                <li class="list-group-item d-flex justify-content-between">
                                    <span>Total Ingredientes:</span>
                                    <span class="badge bg-primary">${estadisticas.totalIngredientes}</span>
                                </li>
                                <li class="list-group-item d-flex justify-content-between">
                                    <span>Bajo Stock:</span>
                                    <span class="badge bg-warning">${estadisticas.bajoStock}</span>
                                </li>
                                <li class="list-group-item d-flex justify-content-between">
                                    <span>Valor Total:</span>
                                    <span class="badge bg-success">S/ ${parseFloat(estadisticas.valorTotalInventario || 0).toFixed(2)}</span>
                                </li>
                            </ul>
                        </div>
                        <div class="col-md-6">
                            <h6>Ingredientes Bajo Stock</h6>
                `;

                if (estadisticas.ingredientesBajoStock && estadisticas.ingredientesBajoStock.length > 0) {
                    contenido += '<ul class="list-group list-group-flush">';
                    estadisticas.ingredientesBajoStock.forEach(ing => {
                        contenido += `
                            <li class="list-group-item">
                                <strong>${ing.nombre}</strong><br>
                                <small class="text-muted">${ing.cantidadActual} ${ing.unidad} (mínimo: ${ing.stockMinimo} ${ing.unidad})</small>
                            </li>
                        `;
                    });
                    contenido += '</ul>';
                } else {
                    contenido += '<p class="text-success">No hay ingredientes bajo stock mínimo</p>';
                }

                contenido += '</div></div>';
                $('#contenidoEstadisticas').html(contenido);
                $('#modalEstadisticas').modal('show');
            })
            .catch(error => {
                showToast('Error al cargar estadísticas', 'error');
            });
    });

    // Cargar estadísticas al inicio
    function cargarEstadisticas() {
        fetch('/inventario/api/estadisticas')
            .then(response => response.json())
            .then(estadisticas => {
                $('#totalIngredientes').text(estadisticas.totalIngredientes || 0);
                $('#bajoStock').text(estadisticas.bajoStock || 0);
                $('#valorInventario').text('S/ ' + parseFloat(estadisticas.valorTotalInventario || 0).toFixed(2));
                
                // Calcular porcentaje promedio de stock
                if (estadisticas.totalIngredientes > 0) {
                    const porcentaje = ((estadisticas.totalIngredientes - estadisticas.bajoStock) / estadisticas.totalIngredientes) * 100;
                    $('#porcentajeStock').text(Math.round(porcentaje) + '%');
                } else {
                    $('#porcentajeStock').text('0%');
                }
            })
            .catch(error => {
                console.error('Error al cargar estadísticas:', error);
            });
    }

    // Función para mostrar toasts
    function showToast(message, type) {
        const Toast = Swal.mixin({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
                toast.addEventListener('mouseenter', Swal.stopTimer)
                toast.addEventListener('mouseleave', Swal.resumeTimer)
            }
        });

        Toast.fire({
            icon: type,
            title: message
        });
    }

    // Cargar estadísticas al inicio
    cargarEstadisticas();
});
