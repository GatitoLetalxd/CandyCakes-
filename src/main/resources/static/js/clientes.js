document.addEventListener('DOMContentLoaded', function () {

    const tablaClientes = $('#tablaClientes').DataTable({
        "ajax": {
            "url": "/clientes/api/listar",
            "dataSrc": ""
        },
        "columns": [
            {"data": "dni"},
            {"data": "nombres"},
            {
                "data": null,
                "render": function (data) {
                    const apellidos = [];
                    if (data.apellidoPaterno) apellidos.push(data.apellidoPaterno);
                    if (data.apellidoMaterno) apellidos.push(data.apellidoMaterno);
                    return apellidos.join(' ') || '-';
                }
            },
            {
                "data": "telefono",
                "render": function (data) {
                    return data || '-';
                }
            },
            {
                "data": "email",
                "render": function (data) {
                    return data || '-';
                }
            },
            {
                "data": "estado",
                "render": function (data) {
                    return data === 1 ? '<span class="badge bg-success">Activo</span>' : '<span class="badge bg-danger">Inactivo</span>';
                }
            },
            {
                "data": "id",
                "render": function (data, type, row) {
                    const estadoBtnClass = row.estado === 1 ? 'btn-warning' : 'btn-success';
                    const estadoBtnIcon = row.estado === 1 ? 'fa-toggle-off' : 'fa-toggle-on';
                    const estadoBtnTitle = row.estado === 1 ? 'Desactivar' : 'Activar';

                    return `
                        <button class="btn btn-info btn-sm btn-editar" data-id="${data}" title="Editar"><i class="fas fa-edit"></i></button>
                        <button class="btn ${estadoBtnClass} btn-sm btn-estado" data-id="${data}" title="${estadoBtnTitle}"><i class="fas ${estadoBtnIcon}"></i></button>
                        <button class="btn btn-danger btn-sm btn-eliminar" data-id="${data}" title="Eliminar"><i class="fas fa-trash"></i></button>
                    `;
                },
                "orderable": false
            }
        ],
        responsive: true,
        autoWidth: false,
        language: { url: 'https://cdn.datatables.net/plug-ins/1.13.6/i18n/es-ES.json' },
        columnDefs: [
            { responsivePriority: 1, targets: 1 }, // Nombres
            { responsivePriority: 2, targets: 6 }, // Acciones
            { responsivePriority: 3, targets: 0 }, // DNI
        ],
        pageLength: 10,
    });

    const modal = new bootstrap.Modal(document.getElementById('modalCliente'));
    const form = document.getElementById('formCliente');

    // Abrir modal para nuevo cliente
    $('#btnNuevoCliente').on('click', function () {
        form.reset();
        $('#clienteId').val('');
        $('#modalClienteLabel').text('Nuevo Cliente');
        $('.is-invalid').removeClass('is-invalid');
        $('#btnConsultarReniec').prop('disabled', false);
        modal.show();
    });

    // Consultar RENIEC
    $('#btnConsultarReniec').on('click', async function () {
        const dni = $('#dni').val().trim();
        
        if (!dni || dni.length !== 8) {
            Swal.fire({
                icon: 'warning',
                title: 'DNI inválido',
                text: 'Por favor ingrese un DNI de 8 dígitos'
            });
            return;
        }

        const btn = $(this);
        const originalHtml = btn.html();
        btn.prop('disabled', true).html('<i class="fas fa-spinner fa-spin"></i> Consultando...');

        try {
            const response = await fetch(`/clientes/api/reniec/consultar?dni=${dni}`);
            const result = await response.json();

            if (result.success && result.data) {
                const data = result.data;
                
                // Llenar los campos con los datos de RENIEC
                if (data.nombres) {
                    $('#nombres').val(data.nombres);
                }
                if (data.apellidoPaterno) {
                    $('#apellidoPaterno').val(data.apellidoPaterno);
                }
                if (data.apellidoMaterno) {
                    $('#apellidoMaterno').val(data.apellidoMaterno);
                }
                if (data.nombreCompleto && !data.nombres) {
                    // Si solo viene nombreCompleto, intentar dividirlo
                    const partes = data.nombreCompleto.split(' ');
                    if (partes.length >= 2) {
                        $('#nombres').val(partes[0]);
                        $('#apellidoPaterno').val(partes[1]);
                        if (partes.length >= 3) {
                            $('#apellidoMaterno').val(partes.slice(2).join(' '));
                        }
                    } else {
                        $('#nombres').val(data.nombreCompleto);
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
            btn.prop('disabled', false).html(originalHtml);
        }
    });

    // Guardar cliente
    $('#btnGuardarCliente').on('click', async function () {
        const id = $('#clienteId').val();
        const data = {
            id: id ? parseInt(id) : null,
            dni: $('#dni').val().trim(),
            nombres: $('#nombres').val().trim(),
            apellidoPaterno: $('#apellidoPaterno').val().trim() || null,
            apellidoMaterno: $('#apellidoMaterno').val().trim() || null,
            telefono: $('#telefono').val().trim() || null,
            email: $('#email').val().trim() || null
        };

        // Validar DNI
        if (!data.dni || data.dni.length !== 8) {
            Swal.fire({
                icon: 'warning',
                title: 'DNI inválido',
                text: 'El DNI debe tener 8 dígitos'
            });
            return;
        }

        // Validar nombres
        if (!data.nombres || data.nombres.trim().length < 2) {
            Swal.fire({
                icon: 'warning',
                title: 'Nombres requeridos',
                text: 'Los nombres son obligatorios y deben tener al menos 2 caracteres'
            });
            return;
        }

        try {
            const response = await fetch('/clientes/api/guardar', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            $('.is-invalid').removeClass('is-invalid');

            if (response.ok) {
                const clienteGuardado = await response.json();
                modal.hide();
                Swal.fire({
                    icon: 'success',
                    title: id ? 'Cliente actualizado' : 'Cliente creado',
                    text: 'Los datos se guardaron correctamente',
                    timer: 2000,
                    showConfirmButton: false
                });
                tablaClientes.ajax.reload();
            } else {
                // Manejar errores de validación
                const responseData = await response.json();
                console.error('Error del servidor:', responseData);
                
                if (typeof responseData === 'object' && !Array.isArray(responseData) && responseData !== null) {
                    // Si es un objeto con errores de validación
                    if (responseData.error) {
                        // Error general
                        Swal.fire({
                            icon: 'error',
                            title: 'Error al guardar',
                            text: responseData.error
                        });
                    } else {
                        // Errores de validación por campo
                        Object.keys(responseData).forEach(key => {
                            $(`#${key}`).addClass('is-invalid');
                            $(`#error-${key}`).text(responseData[key]);
                        });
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
        }
    });

    // Editar cliente
    $('#tablaClientes tbody').on('click', '.btn-editar', function () {
        $('#modalClienteLabel').text('Editar Cliente');
        $('.is-invalid').removeClass('is-invalid');

        const row = tablaClientes.row($(this).parents('tr'));
        const data = row.data();
        
        $('#clienteId').val(data.id);
        $('#dni').val(data.dni);
        $('#nombres').val(data.nombres);
        $('#apellidoPaterno').val(data.apellidoPaterno || '');
        $('#apellidoMaterno').val(data.apellidoMaterno || '');
        $('#telefono').val(data.telefono || '');
        $('#email').val(data.email || '');
        
        // Deshabilitar consulta RENIEC al editar
        $('#btnConsultarReniec').prop('disabled', true);

        modal.show();
    });

    // Cambiar estado
    $('#tablaClientes tbody').on('click', '.btn-estado', async function () {
        const id = $(this).data('id');
        try {
            const response = await fetch(`/clientes/api/cambiar-estado/${id}`, {
                method: 'POST'
            });
            if (response.ok) {
                window.showToast('El estado ha sido cambiado.', 'success');
                tablaClientes.ajax.reload();
            } else {
                window.showToast('No se pudo cambiar el estado.', 'error');
            }
        } catch (error) {
            window.showToast('Error de conexión.', 'error');
        }
    });

    // Eliminar cliente
    $('#tablaClientes tbody').on('click', '.btn-eliminar', function () {
        const id = $(this).data('id');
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
                    const response = await fetch(`/clientes/api/eliminar/${id}`, {
                        method: 'DELETE'
                    });
                    if (response.ok) {
                        window.showToast('El cliente ha sido eliminado.', 'success');
                        tablaClientes.ajax.reload();
                    } else {
                        window.showToast('No se pudo eliminar el cliente.', 'error');
                    }
                } catch (error) {
                    window.showToast('Error de conexión.', 'error');
                }
            }
        });
    });

    // Validar DNI solo números
    $('#dni').on('input', function () {
        this.value = this.value.replace(/[^0-9]/g, '');
    });

    // Cerrar modal y resetear
    $('#modalCliente').on('hidden.bs.modal', function () {
        form.reset();
        $('.is-invalid').removeClass('is-invalid');
        $('#btnConsultarReniec').prop('disabled', false);
    });
});

