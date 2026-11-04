# Rollhaven

**Tienda de juegos de rol, accesorios y artículos de fantasía medieval.**

## Datos del proyecto

- **Alumno:** José Fernando Buelna Espinoza
- **Proyecto:** Rollhaven

## Descripción

Rollhaven es una tienda de comercio electrónico enfocada en productos relacionados con los juegos de rol, como dados, accesorios, manuales, miniaturas y juegos de fantasía.

El proyecto simula el funcionamiento de una tienda en línea, desde la consulta de productos hasta la generación de pedidos y su administración. La información se almacena localmente mediante LocalStorage, por lo que no requiere un servidor, una base de datos ni servicios externos.

## Tecnologías utilizadas

- **HTML:** estructura de las páginas.
- **CSS:** diseño, estilos y adaptación de la interfaz.
- **JavaScript:** funcionalidades e interacción de la tienda.
- **LocalStorage:** persistencia de productos, usuarios, carrito, direcciones y pedidos.

## Instrucciones de ejecución

1. Descargar y descomprimir el proyecto.
2. Abrir la carpeta `Rollhaven`.
3. Ejecutar el archivo `index.html` directamente en un navegador web.

También se puede abrir la carpeta desde Visual Studio Code y ejecutar el proyecto utilizando la extensión Live Server.

No es necesario instalar dependencias ni configurar una base de datos de momento.

## Funcionalidades implementadas

### 1. Página principal y catálogo

- Página principal con navegación y productos destacados.
- Catálogo con más de 10 productos de prueba.
- Imágenes, precios, categorías y descripciones.
- Búsqueda de productos.
- Filtros por categoría y características.
- Ordenamiento de productos.
- Página de detalle de cada producto.

### 2. Carrito de compras

- Agregar productos al carrito.
- Modificar cantidades.
- Eliminar productos.
- Calcular subtotales y total de compra.
- Mantener el contenido del carrito mediante LocalStorage.

### 3. Usuarios

- Registro de nuevos usuarios.
- Inicio y cierre de sesión simulados.
- Perfil editable.
- Administración de direcciones.
- Persistencia de los datos de usuario mediante LocalStorage.

### 4. Pedidos y compras

- Simulación del proceso de compra.
- Selección de dirección y método de pago.
- Generación de pedidos.
- Consulta del historial de pedidos.
- Almacenamiento de los detalles de cada pedido.
- Actualización de existencias al realizar una compra.
- Restauración de existencias cuando se cancela un pedido permitido.

Los pagos son simulados y no se realizan transacciones reales.

### 5. Panel administrativo

El sistema cuenta con un panel de administración independiente que permite:

- Consultar indicadores generales de la tienda.
- Registrar, editar y eliminar productos.
- Consultar y administrar categorías.
- Gestionar existencias.
- Consultar pedidos y actualizar sus estados.
- Cancelar pedidos pendientes o en proceso.
- Consultar usuarios registrados.
- Activar y desactivar cuentas de clientes.

El acceso al panel está restringido a usuarios con rol de administrador.

## Funcionalidad diferenciadora

Rollhaven conserva la funcionalidad diferenciadora de la tienda original asignada: **filtrado de productos por características de juego**.

Los filtros disponibles son:

- Edad recomendada.
- Número de jugadores.
- Duración de la partida.
- Categoría del producto.

Estos filtros permiten encontrar productos de acuerdo con las necesidades de cada jugador o grupo.

## Persistencia de datos

La información se almacena mediante LocalStorage utilizando las siguientes colecciones:

- `rollhaven_productos`
- `rollhaven_categorias`
- `rollhaven_usuarios`
- `rollhaven_carrito`
- `rollhaven_direcciones`
- `rollhaven_pedidos`
- `rollhaven_sesion`

Los datos iniciales se cargan automáticamente cuando no existen registros previos. Los cambios realizados durante el uso de la tienda se conservan al recargar la página en el mismo navegador.

## Credenciales de demostración

**Acceso al panel administrativo:**

- **Correo:** admin@rollhaven.com
- **Contraseña:** 123

Para ingresar, abrir `admin/login.html` desde el proyecto.

También se pueden registrar cuentas de cliente desde la página de registro de la tienda.

## Estructura general del proyecto

- `index.html`: página principal.
- `pages/`: páginas del catálogo, detalle, carrito, registro, inicio de sesión, cuenta y checkout.
- `admin/`: páginas del panel administrativo.
- `assets/`: imágenes, logotipo y recursos gráficos.
- `styles/`: hojas de estilos.
- `scripts/data/`: datos iniciales e inicialización.
- `scripts/repositories/`: acceso y almacenamiento de datos.
- `scripts/services/`: lógica de las funcionalidades.
- `scripts/admin/`: funcionalidades del panel administrativo.
- `scripts/`: scripts generales de la tienda.