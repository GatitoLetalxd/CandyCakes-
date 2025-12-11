document.addEventListener('DOMContentLoaded', function () {
    let modal; // Declarar variable de modal

    // DataTable para productos
    const tablaProductos = $('#tablaProductos').DataTable({
        processing: true,
        ajax: {
            url: '/productos/api/listar',
            dataSrc: 'data' // Los datos están en la propiedad 'data' de la respuesta JSON
        },
        dom: 'rt<"d-flex justify-content-between"ip>', // Ocultar el buscador por defecto de DataTables
        columns: [
            {
                data: 'foto',
                orderable: false,
                searchable: false,
                render: function (data, type, row) {
                    const fotoUrl = data ? `/uploads/productos/${data}` : '/images/placeholder.png';
                    return `<img src="${fotoUrl}?v=${new Date().getTime()}" alt="Foto de ${row.nombre}" class="img-thumbnail" width="50" height="50" style="object-fit: cover;">`;
                }
            },
            { data: 'id' },
            { data: 'nombre' },
            { data: 'categoria.nombre' },
            { data: 'precio', render: $.fn.dataTable.render.number(',', '.', 2, 'S/ ') },
            {
                data: 'stock',
                className: 'text-center fw-bold',
                // El resaltado ahora se hace a nivel de fila
            },
            { data: 'stockMinimo', className: 'text-center' },
            { data: 'estado', render: data => data === 1 ? '<span class="badge bg-success">Activo</span>' : '<span class="badge bg-danger">Inactivo</span>' },
            {
                data: null, // La columna de acciones no se basa en una propiedad de datos específica.
                orderable: false,
                render: function (data, type, row) {
                    const estadoBtnClass = row.estado === 1 ? 'btn-warning' : 'btn-success';
                    const estadoBtnIcon = row.estado === 1 ? 'fa-toggle-off' : 'fa-toggle-on';
                    return `
                        <button class="btn btn-info btn-sm btn-editar" data-id="${row.id}" title="Editar"><i class="fas fa-edit"></i></button>
                        <button class="btn ${estadoBtnClass} btn-sm btn-estado" data-id="${row.id}" title="Activar/Desactivar"><i class="fas ${estadoBtnIcon}"></i></button>
                        <button class="btn btn-danger btn-sm btn-eliminar" data-id="${row.id}" title="Eliminar"><i class="fas fa-trash"></i></button>
                    `;
                }
            }
        ],
        responsive: true,
        createdRow: function (row, data, dataIndex) {
            // Si el stock actual es menor o igual al stock mínimo,
            // añade una clase a toda la fila para resaltarla.
            if (data.stock <= data.stockMinimo) {
                $(row).addClass('table-danger');
            }
        },
        language: { url: 'https://cdn.datatables.net/plug-ins/1.13.6/i18n/es-ES.json' },
        columnDefs: [
            { responsivePriority: 1, targets: 2 }, // Nombre del producto
            { responsivePriority: 2, targets: 8 }, // Acciones
        ]
    });

    // Evento para el campo de búsqueda personalizado
    let searchTimeout;
    $('#customSearch').on('keyup', function () {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => { tablaProductos.search(this.value).draw(); }, 300); // Espera 300ms antes de buscar
    });

    // --- Inicialización de Modales y Lógica Asociada ---
    // Se inicializan después de la tabla para no bloquearla.
    const modalElement = document.getElementById('modalProducto');

    if (modalElement) {
        modal = new bootstrap.Modal(modalElement);
    }

    function loadCategorias() {
        fetch('/productos/api/categorias')
            .then(response => {
                if (!response.ok) throw new Error('No se pudieron cargar las categorías.');
                return response.json();
            })
            .then(categorias => {
                const select = $('#categoria');
                select.empty().append('<option value="">Seleccione...</option>');
                categorias.forEach(cat => select.append(`<option value="${cat.id}">${cat.nombre}</option>`));
            });
    }

    function clearForm() {
        const formProducto = $('#formProducto')[0];
        if (formProducto) {
            formProducto.reset();
        }
        $('#productoId').val('');
        // Restablecer la vista previa de la imagen y el input de archivo
        $('#foto-preview').attr('src', '/images/placeholder.png');
        $('.is-invalid').removeClass('is-invalid');
    }

    $('#btnNuevoProducto').on('click', function () {
        clearForm();
        $('#modalProductoLabel').text('Nuevo Producto');
        if (modal) modal.show();
    });

    $('#tablaProductos tbody').on('click', '.btn-editar', function () {
        const id = $(this).data('id');
        fetch(`/productos/api/${id}`)
            .then(response => {
                if (!response.ok) throw new Error('Producto no encontrado.');
                return response.json();
            })
            .then(producto => {
                clearForm();
                $('#modalProductoLabel').text('Editar Producto');
                $('#productoId').val(producto.id);
                $('#nombre').val(producto.nombre);
                $('#descripcion').val(producto.descripcion);
                $('#precio').val(producto.precio);
                $('#stock').val(producto.stock);
                $('#stockMinimo').val(producto.stockMinimo);
                $('#categoria').val(producto.categoria.id);
                // Mostrar la foto actual del producto
                const fotoUrl = producto.foto ? `/uploads/productos/${producto.foto}` : '/images/placeholder.png';
                $('#foto-preview').attr('src', `${fotoUrl}?v=${new Date().getTime()}`);
                if (modal) modal.show();
            })
            .catch(error => {
                window.showToast(error.message, 'error');
            });
    });

    // CÓDIGO PARA EL BOTÓN DE GUARDAR PRODUCTO
    $('#btnGuardarProducto').on('click', function () {
        $('.is-invalid').removeClass('is-invalid');
    
        const formData = new FormData();
    
        const id = $('#productoId').val() || '';
        const nombre = $('#nombre').val();
        const descripcion = $('#descripcion').val();
        const precio = $('#precio').val();
        const stock = $('#stock').val();
        const stockMinimo = $('#stockMinimo').val();
        const categoriaId = $('#categoria').val();
    
        if (id) formData.append('id', id);
        formData.append('nombre', nombre);
        formData.append('descripcion', descripcion);
        formData.append('precio', precio);
        formData.append('stock', stock);
        formData.append('stockMinimo', stockMinimo);
        formData.append('idCategoria', categoriaId); // ← CORREGIDO
    
        const fileInput = $('#foto')[0];
        if (fileInput.files.length > 0) {
            formData.append('foto', fileInput.files[0]); // ← CORREGIDO
        }
    
        // Determinar URL y método según si es edición o creación
        const url = id ? `/productos/api/${id}` : '/productos/api/guardar';
        const method = id ? 'PUT' : 'POST';
    
        fetch(url, {
            method: method,
            body: formData
        })
        .then(async response => {
            if (response.ok) {
                if (modal) modal.hide();
                const mensaje = id ? 'Producto actualizado' : 'Producto guardado';
                window.showToast(mensaje, 'success');
                tablaProductos.ajax.reload();
            } else {
                const errors = await response.json();
                if (errors && typeof errors.errors === 'object') {
                    Object.keys(errors.errors).forEach(key => {
                        $(`#${key}`).addClass('is-invalid');
                        $(`#${key}-error`).text(errors.errors[key]);
                    });
                } else {
                    window.showToast('Error de validación: Revise los campos.', 'error');
                }
            }
        }).catch(error => {
            console.error('Error:', error);
            window.showToast('Error de conexión o servidor no responde.', 'error');
        });
    });

    // Vista previa de la imagen seleccionada
    $('#foto').on('change', function (event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function (e) {
                $('#foto-preview').attr('src', e.target.result);
            }
            reader.readAsDataURL(file);
        }
    });

    $('#tablaProductos tbody').on('click', '.btn-eliminar', function () {
        const id = $(this).data('id');
        Swal.fire({
            title: '¿Estás seguro?',
            text: "El producto será marcado como eliminado.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc3545',
            cancelButtonText: 'Cancelar',
            confirmButtonText: 'Sí, eliminar'
        }).then(result => {
            if (result.isConfirmed) {
                fetch(`/productos/api/eliminar/${id}`, { method: 'DELETE' })
                    .then(response => {
                        if (response.ok) {
                            window.showToast('Producto eliminado.', 'success');
                            tablaProductos.ajax.reload();
                        } else {
                            window.showToast('No se pudo eliminar el producto.', 'error');
                        }
                    }).catch(error => {
                        window.showToast('Error de conexión.', 'error');
                    });
            }
        });
    });

    $('#tablaProductos tbody').on('click', '.btn-estado', function () {
        const id = $(this).data('id');
        fetch(`/productos/api/cambiar-estado/${id}`, { method: 'POST' })
            .then(response => {
                if (response.ok) {
                    window.showToast('Estado del producto actualizado.', 'success');
                    tablaProductos.ajax.reload();
                } else {
                    window.showToast('No se pudo cambiar el estado.', 'error');
                }
            }).catch(error => {
                window.showToast('Error de conexión.', 'error');
            });
    });

    loadCategorias();
});