# Rollhaven

**Tienda de juegos de rol, accesorios y artículos de fantasía medieval.**

## Datos del proyecto

- **Alumno:** José Fernando Buelna Espinoza
- **Proyecto:** Rollhaven

## Descripción

Rollhaven es una tienda de comercio electrónico enfocada en productos relacionados con los juegos de rol, dados, accesorios, manuales, miniaturas y artículos de fantasía medieval.

El proyecto cubre el proceso completo de una tienda en línea: consulta de productos, carrito, checkout, pago mediante PayPal (sandbox) o efectivo contra entrega, seguimiento de pedidos y un panel de administración.

La aplicación utiliza una arquitectura frontend-backend, con una API REST desarrollada en Node.js y Express, y una base de datos SQLite.

## Tecnologías utilizadas

- **HTML, CSS y JavaScript:** interfaz y funcionalidades del frontend.
- **Node.js y Express:** servidor y API REST.
- **SQLite y better-sqlite3:** almacenamiento y consultas.
- **JWT (JOSE):** autenticación mediante tokens.
- **Helmet:** cabeceras de seguridad (CSP).
- **PayPal JavaScript SDK v6 y Orders API v2:** pasarela de pago en modo sandbox.
- **Chart.js:** gráficas del panel administrativo.
- **Python:** proceso ETL del almacén de datos.
- **pnpm:** administración de dependencias.

## Requisitos previos

- Node.js 26.13 o superior.
- pnpm 12.18 o superior.
- Python 3.13 o superior (solo para el módulo de almacén de datos).
- Visual Studio Code (recomendado).

## Instalación y ejecución

### 1. Descargar el proyecto

Descomprimir el proyecto y abrir la carpeta `Rollhaven` en Visual Studio Code.

### 2. Instalar dependencias

```bash
pnpm install
```

### 3. Variables de entorno

La entrega incluye un archivo `.env` configurado con credenciales de PayPal **sandbox** (no mueven dinero real). Como referencia, el archivo `.env.example` muestra las variables necesarias:

```env
PORT=3000
DB_PATH=./database/rollhaven.db
NODE_ENV=development
JWT_SECRET=cambia_esto_por_una_clave_larga
JWT_EXPIRES_IN=2h
PAYPAL_CLIENT_ID=tu_client_id_sandbox
PAYPAL_CLIENT_SECRET=tu_secret_sandbox
PAYPAL_API=https://api-m.sandbox.paypal.com
```

### 4. Iniciar el servidor

```bash
pnpm dev
```

El servidor sirve la API y las páginas de la tienda en:

`http://localhost:3000`

Al iniciar, el servidor crea las tablas, aplica las migraciones pendientes y carga los datos iniciales de forma automática.

Para comprobar la API: `http://localhost:3000/api/health`

### 5. Crear un administrador (opcional)

```bash
node src/tools/crearAdmin.js
```

## Cuentas de prueba

- **Administrador:** `fernando@gmail.com` / `fernando123` (panel en `http://localhost:3000/admin/`)
- **PayPal:** se requiere una cuenta de comprador de PayPal sandbox. Se crea en developer.paypal.com → Testing Tools → Sandbox Accounts, con una cuenta de tipo **Personal**.

## Funcionalidades implementadas

### 1. Página principal y catálogo

- Página principal con navegación y productos destacados.
- Catálogo con imágenes, precios, categorías y descripciones.
- Búsqueda, filtros y ordenamiento de productos.
- Página de detalle de cada producto.

### 2. Carrito de compras

- Agregar, modificar y eliminar productos.
- Cálculo de subtotales y total.
- Validación de existencias.
- Carrito guardado en la base de datos por usuario.

### 3. Usuarios y autenticación

- Registro, inicio y cierre de sesión.
- Autenticación mediante tokens JWT.
- Perfil editable y administración de direcciones.
- Roles de cliente y administrador, con sesiones separadas para la tienda y el panel.

### 4. Checkout y pagos

- Selección de dirección guardada o captura de una nueva.
- Envío estándar ($80) o express ($150).
- Métodos de pago:
  - **PayPal (sandbox):** el servidor crea la orden, el comprador la aprueba en la ventana de PayPal y el servidor captura y verifica el pago (estado, moneda MXN, monto y pedido) antes de registrarlo.
  - **Efectivo contra entrega:** el pedido se confirma y el pago queda pendiente hasta la entrega.
- Si el pago con PayPal no se completa, el pedido queda pendiente y puede reintentarse sin duplicarlo.
- Las existencias se descuentan al registrar el pago.

### 5. Pedidos

Flujo de estados:

`PENDIENTE → PROCESANDO → ENVIADO → ENTREGADO`, o `CANCELADO`.

- Al marcar como entregado un pedido en efectivo, su pago pasa a aprobado.
- Al cancelar un pedido pagado, su pago se marca como reembolsado y se devuelven las existencias. El reembolso se registra en el sistema; no se ejecuta en PayPal.

### 6. Panel administrativo

- Indicadores generales de la tienda.
- Registro, edición y eliminación de productos y categorías.
- Gestión de existencias.
- Consulta de pedidos con productos, dirección y pagos, y actualización de estados.
- Consulta de usuarios y activación/desactivación de cuentas.

## Funcionalidad diferenciadora

Rollhaven conserva la funcionalidad diferenciadora de la tienda original asignada: **filtrado de productos por características de juego**.

- Edad recomendada.
- Número de jugadores.
- Duración de la partida.
- Categoría del producto.

## API REST

Todas las rutas comienzan con `/api`.

| Ruta | Descripción |
|---|---|
| `/categorias` | Categorías de productos |
| `/productos` | Catálogo y administración de productos |
| `/usuarios` | Registro, sesión y perfil |
| `/direcciones` | Direcciones del usuario |
| `/carrito` | Carrito del usuario |
| `/pedidos` | Creación y consulta de pedidos |
| `/pagos` | Pagos con PayPal y efectivo |
| `/admin` | Panel administrativo (solo administradores) |

### Pagos (`/api/pagos`, requiere sesión)

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/` | Pagos del usuario |
| GET | `/:id` | Detalle de un pago |
| GET | `/paypal/config` | Client ID público de PayPal |
| POST | `/paypal/orden` | Crea la orden en PayPal |
| POST | `/paypal/capturar` | Captura y verifica el pago |
| POST | `/efectivo` | Confirma el pedido con pago contra entrega |

### Administración (`/api/admin`, requiere rol de administrador)

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/resumen` | Indicadores generales |
| GET | `/pedidos` | Lista de pedidos |
| GET / PUT | `/pedidos/:id` | Detalle y cambio de estado |
| GET | `/usuarios` | Lista de usuarios |
| GET / PUT | `/usuarios/:id` | Detalle y actualización de usuario |

## Base de datos

- `database/schema.sql`: estructura de las tablas.
- `database/seed.sql`: datos iniciales.
- `database/rollhaven_script.sql`: script completo (estructura + datos).

Principales entidades: usuario, categoría, producto, imagen de producto, carrito, detalle del carrito, dirección, pedido, detalle del pedido, dirección del pedido, pago y reseña.

Cambios realizados para esta entrega:

- La tabla `pago` acepta el método `PAYPAL`. Las bases existentes se actualizan con una migración automática al iniciar el servidor.
- Los pedidos registran el método de envío (estándar o express).

## Estructura general del proyecto

- `index.html`: página principal.
- `pages/`: catálogo, detalle, carrito, registro, inicio de sesión, cuenta y checkout.
- `admin/`: páginas del panel administrativo.
- `assets/`: imágenes, logotipo y recursos gráficos.
- `styles/`: hojas de estilos.
- `scripts/`: scripts del frontend (`repositories/`, `services/` y `admin/`).
- `src/config/`: conexión e inicialización de la base de datos.
- `src/controllers/`, `src/routes/`, `src/services/`, `src/repositories/`: capas de la API.
- `src/middlewares/`: autenticación, permisos y manejo de errores.
- `src/tools/`: herramienta para crear administradores.
- `database/`: scripts SQL y bases de datos.
- `server.js`: punto de entrada del servidor.

## Consideraciones

- El servidor debe estar en ejecución para usar la tienda.
- PayPal funciona en modo sandbox: los pagos son de prueba y no mueven dinero real.
- Algunos bloqueadores de anuncios (por ejemplo, Brave Shields) impiden cargar PayPal; se recomienda desactivarlos para `localhost`.