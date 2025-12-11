# 📊 API de Ventas - Documentación

## 🚀 Endpoints Disponibles

### 1. **Listar Ventas** 
```
GET /api/ventas
```

**Parámetros:**
- `page` (opcional): Número de página (default: 0)
- `size` (opcional): Tamaño de página (default: 10)
- `sort` (opcional): Campo para ordenar (default: fechaVenta)
- `direction` (opcional): Dirección del orden (asc/desc, default: desc)
- `estado` (opcional): Filtrar por estado
- `cliente` (opcional): Filtrar por nombre de cliente
- `fechaInicio` (opcional): Fecha de inicio (yyyy-MM-dd)
- `fechaFin` (opcional): Fecha de fin (yyyy-MM-dd)

**Ejemplo:**
```
GET /api/ventas?page=0&size=20&estado=PENDIENTE&cliente=Juan
```

### 2. **Obtener Venta por ID**
```
GET /api/ventas/{id}
```

**Ejemplo:**
```
GET /api/ventas/1
```

### 3. **Crear Nueva Venta**
```
POST /api/ventas
```

**Body (JSON):**
```json
{
  "clienteNombre": "Juan Pérez",
  "clienteTelefono": "987654321",
  "clienteEmail": "juan@email.com",
  "direccionEntrega": "Av. Principal 123",
  "metodoPago": "EFECTIVO",
  "observaciones": "Entrega urgente",
  "costoEnvio": 5.00,
  "detalles": [
    {
      "productoId": 1,
      "cantidad": 2,
      "precioUnitario": 25.00,
      "opcionSeleccionada": "1/2",
      "tipoProducto": "torta"
    }
  ]
}
```

### 4. **Actualizar Estado de Venta**
```
PUT /api/ventas/{id}/estado?estado=CONFIRMADA
```

**Estados disponibles:**
- `PENDIENTE`
- `CONFIRMADA`
- `EN_PREPARACION`
- `ENVIADA`
- `ENTREGADA`
- `CANCELADA`

### 5. **Obtener Estadísticas de Ventas**
```
GET /api/ventas/estadisticas?fechaInicio=2024-01-01&fechaFin=2024-12-31
```

### 6. **Buscar Ventas por Cliente**
```
GET /api/ventas/buscar/cliente?cliente=Juan&page=0&size=10
```

### 7. **Obtener Ventas por Estado**
```
GET /api/ventas/estado/PENDIENTE?page=0&size=10
```

### 8. **Resumen de Ventas del Día**
```
GET /api/ventas/resumen/dia
```

### 9. **Productos Más Vendidos**
```
GET /api/ventas/productos-mas-vendidos?fechaInicio=2024-01-01&fechaFin=2024-12-31&limit=10
```

## 📋 Respuestas de Ejemplo

### Listar Ventas
```json
{
  "content": [
    {
      "id": 1,
      "numeroVenta": "V1",
      "clienteNombre": "Juan Pérez",
      "fechaVenta": "2024-10-23T14:30:00",
      "total": 55.00,
      "estado": "PENDIENTE",
      "metodoPago": "EFECTIVO"
    }
  ],
  "totalElements": 1,
  "totalPages": 1,
  "currentPage": 0,
  "size": 10,
  "first": true,
  "last": true
}
```

### Estadísticas
```json
{
  "success": true,
  "data": {
    "totalVentas": 15,
    "totalIngresos": 1250.50,
    "ventasPorEstado": {
      "PENDIENTE": 3,
      "CONFIRMADA": 5,
      "ENTREGADA": 7
    },
    "promedioVenta": 83.37
  }
}
```

### Resumen del Día
```json
{
  "success": true,
  "data": {
    "totalVentas": 5,
    "totalIngresos": 250.00,
    "ventasPendientes": 2,
    "ventasConfirmadas": 3
  }
}
```

## 🔧 Códigos de Estado HTTP

- **200 OK**: Operación exitosa
- **201 Created**: Venta creada exitosamente
- **400 Bad Request**: Error en los datos enviados
- **404 Not Found**: Venta no encontrada
- **500 Internal Server Error**: Error del servidor

## 📝 Notas Importantes

1. **Fechas**: Usar formato `yyyy-MM-dd` para fechas
2. **Paginación**: Los endpoints que devuelven listas soportan paginación
3. **Filtros**: Los filtros son opcionales y se pueden combinar
4. **Estados**: Los estados de venta son predefinidos
5. **Monedas**: Los valores monetarios se manejan con BigDecimal para precisión

## 🚀 Ejemplos de Uso con JavaScript

### Crear una venta
```javascript
const nuevaVenta = {
  clienteNombre: "María García",
  clienteTelefono: "987654321",
  clienteEmail: "maria@email.com",
  direccionEntrega: "Calle 123",
  metodoPago: "YAPE",
  observaciones: "Sin cebolla",
  costoEnvio: 3.00,
  detalles: [
    {
      productoId: 1,
      cantidad: 1,
      precioUnitario: 30.00,
      opcionSeleccionada: "1",
      tipoProducto: "torta"
    }
  ]
};

fetch('/api/ventas', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(nuevaVenta)
})
.then(response => response.json())
.then(data => console.log('Venta creada:', data));
```

### Obtener estadísticas
```javascript
fetch('/api/ventas/estadisticas?fechaInicio=2024-10-01&fechaFin=2024-10-31')
.then(response => response.json())
.then(data => {
  console.log('Total ventas:', data.data.totalVentas);
  console.log('Total ingresos:', data.data.totalIngresos);
});
```

¡Las APIs están listas para usar! 🎉
