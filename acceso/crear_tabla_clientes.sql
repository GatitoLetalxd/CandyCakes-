-- Script SQL para crear la tabla de clientes
-- Compatible con MariaDB/MySQL
-- 
-- Campos visibles en la interfaz: DNI, Nombres, Apellidos, Teléfono, Email, Estado
-- Campos técnicos necesarios: id (clave primaria), updated_at (auditoría)

CREATE TABLE IF NOT EXISTS `clientes` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `dni` varchar(8) NOT NULL,
  `nombres` varchar(100) NOT NULL,
  `apellido_paterno` varchar(100) DEFAULT NULL,
  `apellido_materno` varchar(100) DEFAULT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `estado` int(11) NOT NULL DEFAULT 1,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK_dni_cliente` (`dni`),
  KEY `idx_estado` (`estado`),
  KEY `idx_dni` (`dni`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Comentarios de la tabla
ALTER TABLE `clientes` COMMENT = 'Tabla para gestionar información de clientes';

-- Estados: 1 = Activo, 0 = Inactivo, 2 = Eliminado

