-- Script para agregar la opción de Gestión de Clientes al menú administrativo
-- Ejecutar este script después de crear la tabla de clientes

-- Insertar la nueva opción de menú para Clientes
-- Ajustar el ID según el último ID usado en la tabla opciones
-- Si ya existe la opción con ID 9, cambiar el ID o usar INSERT IGNORE
INSERT INTO `opciones` (`id`, `nombre`, `ruta`, `icono`) VALUES
(9, 'Gestión de Clientes', '/clientes/listar', 'user-friends')
ON DUPLICATE KEY UPDATE 
    `nombre` = 'Gestión de Clientes',
    `ruta` = '/clientes/listar',
    `icono` = 'user-friends';

-- Asignar la opción al perfil de Administrador (id=1)
INSERT INTO `perfil_opcion` (`id_perfil`, `id_opcion`) VALUES
(1, 9) -- Administrador puede gestionar clientes
ON DUPLICATE KEY UPDATE `id_perfil` = `id_perfil`;

-- Actualizar el AUTO_INCREMENT para las opciones (ajustar según el último ID)
ALTER TABLE `opciones` AUTO_INCREMENT = 10;

