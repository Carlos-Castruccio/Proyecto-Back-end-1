# Proyecto Final Backend I

Backend de comercio electrónico desarrollado con Node.js, Express, MongoDB, Mongoose, Handlebars y Socket.IO.

## Descripción

El proyecto implementa una API para gestionar productos y carritos de compra.

Permite crear, consultar, actualizar y eliminar productos. También permite crear carritos, agregar productos, modificar cantidades, eliminar productos específicos y vaciar completamente un carrito.

Incluye vistas web, paginación, filtros, ordenamiento por precio y actualización de productos en tiempo real mediante WebSockets.

## Tecnologías utilizadas

- Node.js
- Express
- MongoDB
- Mongoose
- Express Handlebars
- Socket.IO
- Dotenv

## Instalación

1. Clonar el repositorio.

2. Instalar las dependencias:

```bash
npm install
```

3. Crear un archivo `.env` en la raíz:

```env
PORT=8080
MONGO_URL=tu_conexion_de_mongodb
```

4. Iniciar el servidor:

```bash
npm start
```

Para utilizar reinicio automático durante el desarrollo:

```bash
npm run dev
```

El servidor estará disponible en:

```text
http://localhost:8080
```

## API de productos

### Listar productos

```http
GET /api/products
```

Parámetros opcionales:

- `limit`: cantidad de resultados.
- `page`: número de página.
- `query`: categoría o disponibilidad.
- `sort`: orden por precio, `asc` o `desc`.

Ejemplo de paginación y ordenamiento:

```http
GET /api/products?limit=5&page=1&sort=asc
```

Filtrar por categoría:

```http
GET /api/products?query=periferico
```

Filtrar por disponibilidad:

```http
GET /api/products?query=true
```

### Obtener un producto

```http
GET /api/products/:pid
```

### Crear un producto

```http
POST /api/products
```

Ejemplo de body:

```json
{
    "title": "Monitor Gamer",
    "description": "Monitor de 144hz",
    "code": "MONITOR001",
    "price": 150000,
    "status": true,
    "stock": 10,
    "category": "tecnologia",
    "thumbnails": []
}
```

### Actualizar un producto

```http
PUT /api/products/:pid
```

### Eliminar un producto

```http
DELETE /api/products/:pid
```

## API de carritos

### Crear un carrito

```http
POST /api/carts
```

### Consultar un carrito

```http
GET /api/carts/:cid
```

La consulta utiliza `populate()` de Mongoose para obtener la información completa de los productos.

### Agregar un producto

```http
POST /api/carts/:cid/products/:pid
```

Si el producto ya existe en el carrito, su cantidad se incrementa automáticamente.

### Eliminar un producto

```http
DELETE /api/carts/:cid/products/:pid
```

### Reemplazar todos los productos

```http
PUT /api/carts/:cid
```

Ejemplo de body:

```json
{
    "products": [
        {
            "product": "ID_DEL_PRODUCTO",
            "quantity": 2
        }
    ]
}
```

### Actualizar la cantidad de un producto

```http
PUT /api/carts/:cid/products/:pid
```

Ejemplo de body:

```json
{
    "quantity": 3
}
```

### Vaciar el carrito

```http
DELETE /api/carts/:cid
```

## Vistas

### Listado de productos

```text
http://localhost:8080/products
```

Incluye paginación y actualización automática mediante Socket.IO.

### Detalle de producto

```text
http://localhost:8080/products/:pid
```

Permite consultar la información del producto y agregarlo al carrito.

### Vista del carrito

```text
http://localhost:8080/carts/:cid
```

Permite consultar cantidades, eliminar productos y vaciar el carrito.

## Persistencia

La persistencia principal utiliza MongoDB y Mongoose.

Colecciones utilizadas:

- `products`
- `carts`

El proyecto también conserva lo anterior basada en FileSystem dentro de:

```text
src/dao/fileManagers
```

## Estructura principal

```text
src/
├── config/
├── controllers/
├── dao/
│   └── fileManagers/
├── models/
├── routes/
├── sockets/
├── utils/
└── views/
    └── layouts/
```

## Tiempo real

Socket.IO notifica a la vista después de crear, actualizar o eliminar un producto.

La página recibe el evento:

```text
refreshProducts
```

y actualiza automáticamente el listado.

## Manejo de errores

La API valida:

- IDs de MongoDB.
- Existencia de productos y carritos.
- Cantidades enteras mayores que cero.
- Parámetros de paginación.
- Valores permitidos para el ordenamiento.
- Productos inexistentes dentro de los carritos.

Códigos HTTP utilizados:

- `200`: operación correcta.
- `201`: recurso creado.
- `400`: datos o parámetros inválidos.
- `404`: recurso no encontrado.
- `500`: error interno del servidor.