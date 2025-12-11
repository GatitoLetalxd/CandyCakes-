/**
 * Script para la gestión de usuarios con Bootstrap 5
 * Archivo: src/main/resources/static/js/usuarios.js
 */

$(document).ready(function() {
    // Variables globales
    let dataTable;
    let isEditing = false;
    let usuarioModal;

    // Configuración inicial
    const API_BASE = '/usuarios/api';
    const ENDPOINTS = {
        list: `${API_BASE}/listar`,
        save: `${API_BASE}/guardar`,
        get: (id) => `${API_BASE}/${id}`,
        delete: (id) => `${API_BASE}/eliminar/${id}`,
        profiles: `${API_BASE}/perfiles`,
        toggleStatus: (id) => `${API_BASE}/cambiar-estado/${id}`,
    };

    // Inicializar DataTable
    initializeDataTable(); 

    // Inicializar Modal de Bootstrap
    usuarioModal = new bootstrap.Modal(document.getElementById('usuarioModal'));

    // Cargar perfiles para el select
    loadProfiles();

    // Event Listeners
    setupEventListeners();

    /**
     * Inicializa DataTable con configuración completa
     */
    function initializeDataTable() {
        dataTable = $('#tablaUsuarios').DataTable({
            responsive: true,
            processing: true,
            ajax: {
                url: ENDPOINTS.list,
                dataSrc: '' // La respuesta JSON es el array de datos directamente
            },
            columns: [
                { data: 'id' },
                { data: 'nombre' },
                { data: 'usuario' },
                { data: 'perfil.nombre' }, // Nueva columna para el perfil
                { data: 'correo' },
                {
                    data: 'estado',
                    render: function(data, type, row) {
                        return data === 1
                            ? '<span class="badge text-bg-success">Activo</span>' // estado 1
                            : '<span class="badge text-bg-danger">Inactivo</span>';
                    }
                },
                {
                    data: null,
                    orderable: false,
                    searchable: false,
                    render: function(data, type, row) {
                        return createActionButtons(row);
                    }
                }
            ],
            columnDefs: [
                { responsivePriority: 1, targets: 1 }, // Nombre
                { responsivePriority: 2, targets: 6 }, // Acciones
            ],
            language: {
                url: "//cdn.datatables.net/plug-ins/1.13.6/i18n/es-ES.json",
            },
            pageLength: 10
        });
    }

    /**
     * Crea los botones de acción para cada fila de la tabla
     */
    function createActionButtons(row) {
        const statusBtnClass = row.estado === 1 ? 'btn-warning' : 'btn-success';
        const statusBtnIcon = row.estado === 1 ? 'fa-toggle-off' : 'fa-toggle-on';
        const statusTitle = row.estado === 1 ? 'Desactivar' : 'Activar';

        return `
            <button class="btn btn-info btn-sm action-edit" data-id="${row.id}" title="Editar"><i class="fas fa-edit"></i></button>
            <button class="btn ${statusBtnClass} btn-sm action-status" data-id="${row.id}" title="${statusTitle}"><i class="fas ${statusBtnIcon}"></i></button>
            <button class="btn btn-danger btn-sm action-delete" data-id="${row.id}" title="Eliminar"><i class="fas fa-trash"></i></button>
        `;
    }

    /**
     * Configura todos los event listeners
     */
    function setupEventListeners() {
        // Botón nuevo registro
        $('#btnNuevoRegistro').on('click', openModalForNew);

        // No es necesario un listener para cerrar el modal, Bootstrap lo maneja con data-bs-dismiss

        // Submit form
        $('#formUsuario').on('submit', function(e) {
            e.preventDefault();
            saveUsuario();
        });

        // Eventos de la tabla (delegados)
        $('#tablaUsuarios tbody').on('click', '.action-edit', handleEdit);
        $('#tablaUsuarios tbody').on('click', '.action-status', handleToggleStatus);
        $('#tablaUsuarios tbody').on('click', '.action-delete', handleDelete);

        // Botón para mostrar campo de contraseña en edición
        $('#btnChangePassword').on('click', function() {
            $(this).hide();
            $('#password-field-group').show();
            $('#clave').prop('required', true).focus();
        });
    }

    /**
     * Carga la lista de usuarios desde el backend y redibuja la tabla
     */
    function loadUsuarios() {
        // DataTables se encarga de la carga y el indicador de "processing"
        // Simplemente recargamos los datos desde la fuente AJAX
        dataTable.ajax.reload();
    }

    /**
     * Carga los perfiles en el select del modal
     */
    function loadProfiles() {
        fetch(ENDPOINTS.profiles)
            .then(response => response.json())
            .then(profiles => {
                const select = $('#id_perfil');
                select.empty().append('<option value="">Seleccione un perfil...</option>');
                profiles.forEach(profile => {
                    select.append(`<option value="${profile.id}">${profile.nombre}</option>`);
                });
            }).catch(error => {
                console.error('Error cargando perfiles:', error);
                window.showToast('Error de conexión al cargar perfiles.', 'error');
            });
    }

    /**
     * Guarda un usuario (crear o actualizar)
     */
    function saveUsuario() {
        clearFieldErrors();

        const formData = {
            id: $('#id').val() || null,
            nombre: $('#nombre').val().trim(),
            usuario: $('#usuario').val().trim(),
            clave: $('#clave').val(),
            correo: $('#correo').val().trim(),
            perfil: {
                id: $('#id_perfil').val()
            }
        };

        // Validación básica del lado cliente
        if (!validateForm(formData)) {
            return;
        }

        // Si es edición y la clave está vacía, no enviarla
        if (isEditing && !formData.clave) {
            delete formData.clave;
        }

        showLoading(true);

        fetch(ENDPOINTS.save, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        })
        .then(response => {
            if (response.ok) {
                return response.json();
            }
            // Si la respuesta no es OK, intenta leer el cuerpo como JSON (para errores de validación)
            return response.json().then(errorData => Promise.reject(errorData));
        })
        .then(savedUsuario => {
                hideModal();
            window.showToast(isEditing ? 'Usuario actualizado correctamente' : 'Usuario creado correctamente', 'success');
                loadUsuarios(); // Recargar la tabla
        })
        .catch(errors => {
            // Si 'errors' es un objeto, son errores de validación. Si no, es un error de red.
            if (typeof errors === 'object' && !Array.isArray(errors) && errors !== null) {
                Object.keys(errors).forEach(field => showFieldError(field, errors[field]));
            } else {
                console.error('Error:', errors);
                window.showToast('Error de conexión con el servidor.', 'error');
            }
        })
        .finally(() => {
            showLoading(false);
        });
    }

    /**
     * Maneja la edición de un usuario
     */
    function handleEdit(e) {
        e.preventDefault();
        const id = $(this).data('id');

        showLoading(true);

        fetch(ENDPOINTS.get(id))
            .then(response => {
                if (!response.ok) {
                    throw new Error('Usuario no encontrado');
                }
                return response.json();
            })
            .then(usuario => {
                openModalForEdit(usuario);
            })
            .catch(error => {
                console.error('Error:', error);
                window.showToast('No se pudieron cargar los datos del usuario.', 'error');
            })
            .finally(() => {
                showLoading(false);
            });
    }

    /**
     * Maneja el cambio de estado de un usuario
     */
    function handleToggleStatus(e) {
        e.preventDefault();
        const id = $(this).data('id');

        showLoading(true);

        fetch(ENDPOINTS.toggleStatus(id), {
            method: 'POST'
        })
        .then(response => {
            if (response.ok) {
                window.showToast('Estado del usuario actualizado.', 'success');
                loadUsuarios(); // Recargar la tabla
            } else {
                window.showToast('Error al cambiar el estado.', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            window.showToast('Error de conexión con el servidor.', 'error');
        })
        .finally(() => {
            showLoading(false);
        });
    }

    /**
     * Maneja la eliminación de un usuario
     */
    function handleDelete(e) {
        e.preventDefault();

        const id = $(this).data('id');

        Swal.fire({
            title: '¿Estás seguro?',
            text: "¡No podrás revertir esta acción!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc3545',
            cancelButtonColor: '#6c757d',
            confirmButtonText: 'Sí, ¡eliminar!',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                showLoading(true);

                fetch(ENDPOINTS.delete(id), {
                    method: 'DELETE'
                })
                .then(response => {
                    if (response.ok) {
                        window.showToast('Usuario eliminado correctamente.', 'success');
                        loadUsuarios(); // Recargar la tabla
                    } else {
                        window.showToast('Error al eliminar el usuario.', 'error');
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    window.showToast('Error de conexión con el servidor.', 'error');
                })
                .finally(() => {
                    showLoading(false);
                });
            }
        });
    }

    /**
     * Abre el modal para crear nuevo usuario
     */
    function openModalForNew() {
        isEditing = false;
        clearForm();
        $('#modalTitle').text('Agregar Usuario');
        
        // Para nuevos usuarios, la contraseña es visible y obligatoria
        $('#btnChangePassword').hide();
        $('#password-field-group').show();
        $('#clave').prop('required', true).attr('placeholder', 'Mínimo 6 caracteres');
        showModal();
    }

    /**
     * Abre el modal para editar usuario
     */
    function openModalForEdit(usuario) {
        isEditing = true;
        clearForm();
        $('#modalTitle').text('Editar Usuario');

        $('#id').val(usuario.id);
        $('#nombre').val(usuario.nombre);
        $('#usuario').val(usuario.usuario);
        $('#correo').val(usuario.correo);
        $('#id_perfil').val(usuario.perfil ? usuario.perfil.id : '');

        // En edición, ocultar campo de contraseña y mostrar botón
        $('#password-field-group').hide();
        $('#btnChangePassword').show();
        $('#clave').val('').prop('required', false);

        showModal();
    }

    /**
     * Muestra el modal
     */
    function showModal() {
        usuarioModal.show();
    }

    /**
     * Oculta el modal
     */
    function hideModal() {
        usuarioModal.hide();
        clearForm();
    }

    /**
     * Limpia el formulario y resetea el estado
     */
    function clearForm() {
        $('#formUsuario')[0].reset();
        $('#formUsuario .form-control').removeClass('is-invalid');
        $('.invalid-feedback').text('');
        // Resetear estado de la sección de contraseña
        $('#password-field-group').hide();
        $('#btnChangePassword').hide();
        $('#clave').prop('required', false);
        isEditing = false;
    }

    /**
     * Valida el formulario del lado cliente
     */
    function validateForm(formData) {
        let hasErrors = false;
        clearFieldErrors();

        if (!formData.nombre) {
            showFieldError('nombre', 'El nombre es obligatorio');
            hasErrors = true;
        } else if (formData.nombre.length < 2) {
            showFieldError('nombre', 'El nombre debe tener al menos 2 caracteres');
            hasErrors = true;
        }

        if (!formData.usuario) {
            showFieldError('usuario', 'El usuario es obligatorio');
            hasErrors = true;
        } else if (formData.usuario.length < 3) {
            showFieldError('usuario', 'El usuario debe tener al menos 3 caracteres');
            hasErrors = true;
        }

        if (!formData.perfil.id) {
            showFieldError('id_perfil', 'Debe seleccionar un perfil');
            hasErrors = true;
        }

        // La contraseña es obligatoria si no se está editando, o si se está editando y el campo es visible.
        if (($('#password-field-group').is(':visible') && !formData.clave)) {
            showFieldError('clave', 'La contraseña es obligatoria');
            hasErrors = true;
        } else if (formData.clave && formData.clave.length < 6) {
            showFieldError('clave', 'La contraseña debe tener al menos 6 caracteres');
            hasErrors = true;
        }

        if (!formData.correo) {
            showFieldError('correo', 'El correo es obligatorio');
            hasErrors = true;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.correo)) {
            showFieldError('correo', 'El formato del correo no es válido');
            hasErrors = true;
        }

        return !hasErrors;
    }

    /**
     * Muestra error en un campo específico
     */
    function showFieldError(fieldName, message) {
        const field = $(`#${fieldName}, [name="${fieldName}"]`);
        const errorDiv = $(`#${fieldName}-error`);

        field.addClass('is-invalid');
        errorDiv.text(message);
    }

    /**
     * Limpia todos los errores de campo
     */
    function clearFieldErrors() {
        $('.invalid-feedback').text('');
        $('#formUsuario .form-control, #formUsuario .form-select').removeClass('is-invalid');
    }

    /**
     * Muestra/oculta indicador de carga
     */
    function showLoading(show) {
        const overlayId = 'loading-overlay';
        const $overlay = $(`#${overlayId}`);

        if (show) {
            if ($overlay.length === 0) {
                const spinner = $('<div>', { class: 'spinner-border text-primary', role: 'status' })
                    .append($('<span>', { class: 'visually-hidden' }).text('Loading...'));
                const newOverlay = $('<div>', { id: overlayId, class: 'loading-overlay' })
                    .append(spinner);
                $('body').append(newOverlay);
            }
        } else {
            $overlay.remove();
        }
    }
});