/**
 * Script principal con lógica común para toda la aplicación.
 * Archivo: src/main/resources/static/js/main.js
 */

$(document).ready(function() {
    /**
     * Configura la interactividad del sidebar responsivo.
     */
    function setupSidebar() {
        const sidebar = $('#sidebar');
        const openSidebarBtn = $('#open-sidebar');
        const closeSidebarBtn = $('#close-sidebar');
        const sidebarOverlay = $('#sidebar-overlay');

        openSidebarBtn.on('click', function() {
            sidebar.addClass('active');
            sidebarOverlay.addClass('active');
        });

        function closeSidebar() {
            sidebar.removeClass('active');
            sidebarOverlay.removeClass('active');
        }

        closeSidebarBtn.on('click', closeSidebar);
        sidebarOverlay.on('click', closeSidebar);
    }

    /**
     * Muestra una notificación Toast de Bootstrap 5.
     * @param {string} message - El mensaje a mostrar.
     * @param {string} type - 'success' (verde) o 'error' (rojo).
     */
    window.showToast = function(message, type = 'success') {
        const toastContainer = $('#notification-container');
        if (toastContainer.length === 0) {
            $('body').append('<div id="notification-container" class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 1100"></div>');
        }

        const toastId = 'toast-' + Date.now();
        const toastClass = type === 'success' ? 'text-bg-success' : 'text-bg-danger';

        const toastHtml = `
            <div id="${toastId}" class="toast align-items-center ${toastClass} border-0" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="d-flex">
                    <div class="toast-body">${message}</div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
            </div>`;

        $('#notification-container').append(toastHtml);
        new bootstrap.Toast(document.getElementById(toastId), { delay: 5000 }).show();
    }

    // Inicializar la funcionalidad del sidebar en cada carga de página.
    setupSidebar();

    /**
     * Inicializa Feather Icons en toda la aplicación.
     * Busca elementos con el atributo `data-feather` y los reemplaza por SVG.
     */
    if (typeof feather !== 'undefined') {
        feather.replace({ 'aria-hidden': 'true' });
    }
});