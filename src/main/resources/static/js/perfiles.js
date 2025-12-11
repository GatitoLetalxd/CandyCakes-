/**
 * Script para la gestión de perfiles y permisos
 * Archivo: src/main/resources/static/js/perfiles.js
 */

$(document).ready(function() {
    // Variables globales
    let dataTable;
    let isEditing = false;
    let perfilModal;
    let permisosModal;

    // Configuración inicial
    const API_BASE = '/perfiles/api';
    const ENDPOINTS = {
        list: `${API_BASE}/listar`,
        save: `${API_BASE}/guardar`,
        get: (id) => `${API_BASE}/${id}`,
        toggleStatus: (id) => `${API_BASE}/cambiar-estado/${id}`,
        delete: (id) => `${API_BASE}/eliminar/${id}`,
        options: `${API_BASE}/opciones`
    };

    // Inicializar Componentes
    initializeDataTable();
    perfilModal = new bootstrap.Modal(document.getElementById('perfilModal'));
    permisosModal = new bootstrap.Modal(document.getElementById('permisosModal'));

    // Event Listeners
    setupEventListeners();

    /**
     * Inicializa DataTable
     */
    function initializeDataTable() {
        dataTable = $('#tablaPerfiles').DataTable({
            responsive: true,
            processing: true,
            ajax: {
                url: ENDPOINTS.list,
                dataSrc: ''
            },
            columns: [
                { data: 'id' },
                { data: 'nombre' },
                { data: 'descripcion' },
                {
                    data: 'estado',
                    render: (data) => data === 1 ? '<span class="badge text-bg-success">Activo</span>' : '<span class="badge text-bg-danger">Inactivo</span>'
                },
                {
                    data: null,
                    orderable: false,
                    searchable: false,
                    render: (data, type, row) => createActionButtons(row)
                }
            ],
            columnDefs: [
                { responsivePriority: 1, targets: 1 },
                { responsivePriority: 2, targets: 4 },
            ],
            language: { url: "//cdn.datatables.net/plug-ins/1.13.6/i18n/es-ES.json" },
            pageLength: 10
        });
    }

    /**
     * Crea los botones de acción para cada fila
     */
    function createActionButtons(row) {
        const statusBtnClass = row.estado === 1 ? 'btn-warning' : 'btn-success';
        const statusBtnIcon = row.estado === 1 ? 'fa-toggle-off' : 'fa-toggle-on';
        const statusTitle = row.estado === 1 ? 'Desactivar' : 'Activar';

        return `
            <button class="btn btn-secondary btn-sm action-permissions" data-id="${row.id}" title="Permisos"><i class="fas fa-shield-alt"></i></button>
            <button class="btn btn-info btn-sm action-edit" data-id="${row.id}" title="Editar"><i class="fas fa-edit"></i></button>
            <button class="btn ${statusBtnClass} btn-sm action-status" data-id="${row.id}" title="${statusTitle}"><i class="fas ${statusBtnIcon}"></i></button>
            <button class="btn btn-danger btn-sm action-delete" data-id="${row.id}" title="Eliminar"><i class="fas fa-trash"></i></button>
        `;
    }

    /**
     * Configura todos los event listeners
     */
    function setupEventListeners() {
        $('#btnNuevoRegistro').on('click', openModalForNew);
        $('#formPerfil').on('submit', (e) => { e.preventDefault(); savePerfil(); });
        $('#tablaPerfiles tbody').on('click', '.action-edit', handleEdit);
        $('#tablaPerfiles tbody').on('click', '.action-status', handleToggleStatus);
        $('#tablaPerfiles tbody').on('click', '.action-permissions', handlePermissions);
        $('#btnGuardarPermisos').on('click', savePermissions);
        $('#tablaPerfiles tbody').on('click', '.action-delete', handleDelete);
    }

    /**
     * Recarga la tabla
     */
    function reloadTable() {
        dataTable.ajax.reload();
    }

    /**
     * Guarda un perfil (crear o actualizar)
     */
    function savePerfil() {
        const perfilData = {
            id: $('#id').val() || null,
            nombre: $('#nombre').val().trim(),
            descripcion: $('#descripcion').val().trim(),
        };

        if (!perfilData.nombre) {
            showFieldError('nombre', 'El nombre es obligatorio');
            return;
        }

        showLoading(true);
        fetch(ENDPOINTS.save, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(perfilData)
        })
        .then(response => {
            if (response.ok) {
                perfilModal.hide();
                window.showToast(isEditing ? 'Perfil actualizado' : 'Perfil creado', 'success');
                reloadTable();
                return response.json();
            } else {
                window.showToast('Error al guardar el perfil.', 'error');
                return Promise.reject('Error al guardar');
            }
        })
        .catch(error => window.showToast('Error de conexión con el servidor.', 'error'))
        .finally(() => showLoading(false));
    }

    /**
     * Maneja la edición de un perfil
     */
    function handleEdit(e) {
        const id = $(this).data('id');
        showLoading(true);
        fetch(ENDPOINTS.get(id))
            .then(response => {
                if (response.ok) {
                    return response.json();
                } else {
                    return Promise.reject('Perfil no encontrado');
                }
            })
            .then(perfil => openModalForEdit(perfil))
            .catch(error => window.showToast('Error de conexión con el servidor.', 'error'))
            .finally(() => showLoading(false));
    }

    /**
     * Maneja el cambio de estado de un perfil
     */
    function handleToggleStatus(e) {
        const id = $(this).data('id');
        showLoading(true);
        fetch(ENDPOINTS.toggleStatus(id), { method: 'POST' })
            .then(response => {
                if (response.ok) {
                    window.showToast('Estado del perfil actualizado.', 'success');
                    reloadTable();
                } else {
                    window.showToast('Error al cambiar el estado.', 'error');
                }
            })
            .catch(error => window.showToast('Error de conexión con el servidor.', 'error'))
            .finally(() => showLoading(false));
    }

    /**
     * Maneja la eliminación de un perfil
     */
    function handleDelete(e) {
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
                        window.showToast('Perfil eliminado correctamente.', 'success');
                        reloadTable();
                    } else {
                        window.showToast('Error al eliminar el perfil.', 'error');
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
     * Maneja la apertura del modal de permisos
     */
    async function handlePermissions(e) {
        const id = $(this).data('id');
        showLoading(true);
        $('#permisoPerfilId').val(id);

        try {
            const [perfilRes, opcionesRes] = await Promise.all([
                fetch(ENDPOINTS.get(id)),
                fetch(ENDPOINTS.options)
            ]);

            if (perfilRes.ok && opcionesRes.ok) {
                const perfil = await perfilRes.json();
                const opciones = await opcionesRes.json();

                $('#permisoPerfilNombre').text(perfil.nombre);
                const listaOpciones = $('#listaOpciones');
                listaOpciones.empty();

                opciones.forEach(opcion => {
                    const isChecked = perfil.opciones.some(p_op => p_op.id === opcion.id);
                    const item = `
                        <label class="list-group-item">
                            <input class="form-check-input me-1" type="checkbox" value="${opcion.id}" ${isChecked ? 'checked' : ''} name="opciones">
                            ${opcion.nombre}
                        </label>
                    `;
                    listaOpciones.append(item);
                });
                permisosModal.show();
            } else {
                window.showToast('Error al cargar datos de permisos.', 'error');
            }
        } catch (error) {
            window.showToast('Error de conexión con el servidor.', 'error');
        } finally {
            showLoading(false);
        }
    }

    /**
     * Guarda los permisos seleccionados para un perfil
     */
    async function savePermissions() {
        const perfilId = $('#permisoPerfilId').val();
        const selectedOpciones = $('#listaOpciones input:checked').map(function() {
            return { id: $(this).val() };
        }).get();

        showLoading(true);
        try {
            // Primero, obtenemos el perfil completo para no perder sus otros datos
            const perfilRes = await fetch(ENDPOINTS.get(perfilId));
            if (!perfilRes.ok) {
                window.showToast('No se pudo obtener el perfil para actualizar.', 'error');
                return;
            }
            const perfilToUpdate = await perfilRes.json();
            perfilToUpdate.opciones = selectedOpciones;

            // Ahora guardamos el perfil con las opciones actualizadas
            const saveRes = await fetch(ENDPOINTS.save, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(perfilToUpdate)
            });

            if (saveRes.ok) {
                permisosModal.hide();
                window.showToast('Permisos actualizados correctamente.', 'success');
            } else {
                window.showToast('Error al guardar permisos.', 'error');
            }
        } catch (error) {
            window.showToast('Error de conexión con el servidor.', 'error');
        } finally {
            showLoading(false);
        }
    }

    // Funciones de utilidad para el modal y formulario
    function openModalForNew() {
        isEditing = false;
        clearForm();
        $('#modalTitle').text('Agregar Perfil');
        perfilModal.show();
    }

    function openModalForEdit(perfil) {
        isEditing = true;
        clearForm();
        $('#modalTitle').text('Editar Perfil');
        $('#id').val(perfil.id);
        $('#nombre').val(perfil.nombre);
        $('#descripcion').val(perfil.descripcion);
        perfilModal.show();
    }

    function clearForm() {
        $('#formPerfil')[0].reset();
        clearFieldErrors();
    }

    function showFieldError(field, message) {
        $(`#${field}`).addClass('is-invalid');
        $(`#${field}-error`).text(message);
    }

    function clearFieldErrors() {
        $('.form-control').removeClass('is-invalid');
        $('.invalid-feedback').text('');
    }

    function showLoading(show) {
        const overlayId = 'loading-overlay';
        let $overlay = $(`#${overlayId}`);
        if (show) {
            if ($overlay.length === 0) {
                $('body').append('<div id="loading-overlay" class="loading-overlay"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div></div>');
            }
        } else {
            $overlay.remove();
        }
    }
});