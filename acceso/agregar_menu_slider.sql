-- Script para agregar la opción de Gestión Slider al menú administrativo
-- Ejecutar este script para agregar el slider al menú del sidebar

-- Insertar la nueva opción de menú para Slider
-- Ajustar el ID según el último ID usado en la tabla opciones
-- Si ya existe la opción con ID 10, cambiar el ID o usar INSERT IGNORE
INSERT INTO `opciones` (`id`, `nombre`, `ruta`, `icono`) VALUES
(10, 'Gestión Slider', '/admin/slider', 'images')
ON DUPLICATE KEY UPDATE 
    `nombre` = 'Gestión Slider',
    `ruta` = '/admin/slider',
    `icono` = 'images';

-- Asignar la opción al perfil de Administrador (id=1)
-- NOTA: La tabla correcta es 'perfil_opcion' (sin 's' al final)
INSERT INTO `perfil_opcion` (`id_perfil`, `id_opcion`) VALUES
(1, 10) -- Administrador puede gestionar slider
ON DUPLICATE KEY UPDATE `id_perfil` = `id_perfil`;

-- Actualizar el AUTO_INCREMENT para las opciones (ajustar según el último ID)
ALTER TABLE `opciones` AUTO_INCREMENT = 11;

