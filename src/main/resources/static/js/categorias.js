document.addEventListener('DOMContentLoaded', function () {

    const tablaCategorias = $('#tablaCategorias').DataTable({
        "ajax": {
            "url": "/categorias/api/listar", // Endpoint de la API
            "dataSrc": "" // La respuesta es el array de datos directamente
        },
        "columns": [
            {"data": "id"},
            {"data": "nombre"},
            {"data": "descripcion"},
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
            { responsivePriority: 1, targets: 1 }, // Nombre
            { responsivePriority: 2, targets: 4 }, // Acciones
            { responsivePriority: 3, targets: 3 }, // Estado
        ],
        pageLength: 10,
    });

    const modal = new bootstrap.Modal(document.getElementById('modalCategoria'));
    const form = document.getElementById('formCategoria');

    // Abrir modal para nueva categoría
    $('#btnNuevaCategoria').on('click', function () {
        form.reset();
        $('#categoriaId').val('');
        $('#modalCategoriaLabel').text('Nueva Categoría');
        $('.is-invalid').removeClass('is-invalid');
        modal.show();
    });

    // Guardar categoría
    $('#btnGuardarCategoria').on('click', async function () {
        const id = $('#categoriaId').val();
        const data = {
            id: id ? parseInt(id) : null,
            nombre: $('#nombre').val(),
            descripcion: $('#descripcion').val()
        };

        try {
            const response = await fetch('/categorias/api/guardar', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            $('.is-invalid').removeClass('is-invalid');

            if (response.ok) {
                modal.hide();
                window.showToast(id ? 'Categoría actualizada' : 'Categoría creada', 'success');
                tablaCategorias.ajax.reload();
            } else {
                // Si la respuesta no es OK, intenta leer el cuerpo como JSON (para errores de validación)
                const errors = await response.json();
                if (typeof errors === 'object' && !Array.isArray(errors) && errors !== null) {
                    Object.keys(errors).forEach(key => {
                        $(`#${key}`).addClass('is-invalid');
                        $(`#error-${key}`).text(errors[key]);
                    });
                } else {
                    window.showToast('Ocurrió un error inesperado.', 'error');
                }
            }
        } catch (error) {
            window.showToast('No se pudo conectar con el servidor.', 'error');
        }
    });

    // Editar categoría
    $('#tablaCategorias tbody').on('click', '.btn-editar', function () {
        $('#modalCategoriaLabel').text('Editar Categoría');
        $('.is-invalid').removeClass('is-invalid');

        // Obtener datos directamente de la fila para evitar problemas con data anidada
        const row = tablaCategorias.row($(this).parents('tr'));
        const data = row.data();
        $('#categoriaId').val(data.id);
        $('#nombre').val(data.nombre);
        $('#descripcion').val(data.descripcion);

        modal.show();
    });

    // Cambiar estado
    $('#tablaCategorias tbody').on('click', '.btn-estado', async function () {
        const id = $(this).data('id');
        try {
            const response = await fetch(`/categorias/api/cambiar-estado/${id}`, {
                method: 'POST'
            });
            if (response.ok) {
                window.showToast('El estado ha sido cambiado.', 'success');
                tablaCategorias.ajax.reload();
            } else {
                window.showToast('No se pudo cambiar el estado.', 'error');
            }
        } catch (error) {
            window.showToast('Error de conexión.', 'error');
        }
    });

    // Eliminar categoría
    $('#tablaCategorias tbody').on('click', '.btn-eliminar', function () {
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
                    const response = await fetch(`/categorias/api/eliminar/${id}`, {
                        method: 'DELETE'
                    });
                    if (response.ok) {
                        window.showToast('La categoría ha sido eliminada.', 'success');
                        tablaCategorias.ajax.reload();
                    } else {
                        window.showToast('No se pudo eliminar la categoría.', 'error');
                    }
                } catch (error) {
                    window.showToast('Error de conexión.', 'error');
                }
            }
        });
    });
});