# Candy Cakes – Gestión y Catálogo

Aplicación web para catálogo público, carrito, ventas y panel administrativo de una pastelería. Construida con Spring Boot 3 y Thymeleaf, incluye API REST para ventas, gestión de productos, clientes y slider del sitio.

## Tecnologías
- Java 21, Spring Boot 3 (Web, Data JPA, Validation, Thymeleaf)
- MySQL/MariaDB
- Maven Wrapper (`mvnw`)
- Frontend: HTML/Thymeleaf, Bootstrap, JS (vanilla + helpers)

## Estructura relevante
- `src/main/java` – código de aplicación (controladores, servicios, repositorios, config)
- `src/main/resources/templates` – vistas Thymeleaf
- `src/main/resources/static` – JS/CSS estáticos
- `fotos/` – imágenes de productos (servidas en `/uploads/productos`)
- `comprobantes/` – comprobantes subidos
- `site-images/` y `category-overrides/` – imágenes administrables (logos, banners, overrides)
- `config/site-config.json` – configuración editable del sitio (logos/banners)
- `config/ventas.json` – almacenamiento JSON opcional de ventas
- `acceso2.sql` (raíz del repo) – script SQL con estructura + datos de ejemplo
- `acceso/acceso/*.sql` – scripts auxiliares de menús/tablas
- `API_VENTAS_DOCUMENTACION.md` – documentación de endpoints de ventas

## Requisitos
- JDK 21
- Maven (o usar `./mvnw`)
- MySQL/MariaDB en `localhost:3306`

## Configuración rápida
1) Base de datos  
```sql
CREATE DATABASE acceso2 CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
```
Opcional: importar datos de ejemplo  
```bash
mysql -u <usuario> -p acceso2 < acceso2.sql
```

2) Ajusta credenciales en `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/acceso2
spring.datasource.username=tu_usuario
spring.datasource.password=tu_password

file.upload-dir=./fotos/
comprobante.upload-dir=./comprobantes/
```

3) Rutas de archivos (ya creadas en el repo):
- Productos: `./fotos`
- Comprobantes: `./comprobantes`
- Logos/Banners: `./site-images`
- Overrides de categorías: `./category-overrides`
- Config del sitio/ventas: `./config`

## Ejecutar en local
```bash
# en acceso/
./mvnw spring-boot:run
```
La app levanta en `http://localhost:8080`.

## Build (JAR)
```bash
./mvnw clean package -DskipTests
# JAR en target/acceso-0.0.1-SNAPSHOT.jar
```

## Despliegue sugerido (Ubuntu)
- Java 21 + MySQL/MariaDB
- Copiar proyecto a `/opt/acceso`
- Servicio systemd apuntando al JAR
- nginx como reverse proxy a `127.0.0.1:8080`
- Certbot para SSL (`certbot --nginx -d tu-dominio`)

## API
Documentación en `API_VENTAS_DOCUMENTACION.md`. Endpoints principales bajo `/api/ventas`.

## Autores
- Rogeero Daniel Montufar Merma — Supervisor y encargado de despliegue  
- Luz de Belen Montenegro Samame — Desarrolladora y programadora

