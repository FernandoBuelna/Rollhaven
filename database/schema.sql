-- ===========================================================
-- ROLLHAVEN
-- Base de datos operacional (OLTP)
-- SQLite 3

PRAGMA foreign_keys = ON;

-- ============================================================
-- 1. USUARIO
-- ============================================================

CREATE TABLE IF NOT EXISTS usuario (
    id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    apellido TEXT NOT NULL,
    correo TEXT NOT NULL COLLATE NOCASE UNIQUE,
    contrasena_hash TEXT NOT NULL,
    telefono TEXT,
    rol TEXT NOT NULL DEFAULT 'CLIENTE'
        CHECK (rol IN ('CLIENTE', 'ADMIN')),
    fecha_registro TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    activo INTEGER NOT NULL DEFAULT 1
        CHECK (activo IN (0, 1))
);

-- ============================================================
-- 2. DIRECCION
-- ============================================================

CREATE TABLE IF NOT EXISTS direccion (
    id_direccion INTEGER PRIMARY KEY AUTOINCREMENT,
    id_usuario INTEGER NOT NULL,
    nombre_receptor TEXT NOT NULL,
    telefono TEXT NOT NULL,
    calle TEXT NOT NULL,
    numero TEXT NOT NULL,
    colonia TEXT NOT NULL,
    ciudad TEXT NOT NULL,
    estado TEXT NOT NULL,
    codigo_postal TEXT NOT NULL,
    referencias TEXT,
    es_principal INTEGER NOT NULL DEFAULT 0
        CHECK (es_principal IN (0, 1)),

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_direccion_principal_usuario
    ON direccion(id_usuario)
    WHERE es_principal = 1;

-- ============================================================
-- 3. CARRITO
-- ============================================================

CREATE TABLE IF NOT EXISTS carrito (
    id_carrito INTEGER PRIMARY KEY AUTOINCREMENT,
    id_usuario INTEGER NOT NULL UNIQUE,
    fecha_creacion TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);

-- ============================================================
-- 4. PRODUCTO
-- Catálogo de Rollhaven: dados, accesorios, manuales,
-- miniaturas, mapas, escenarios y juegos de rol.
-- Cada producto pertenece a una sola categoría.
-- ============================================================

CREATE TABLE IF NOT EXISTS producto (
    id_producto INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    precio REAL NOT NULL CHECK (precio >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    edad_minima INTEGER NOT NULL DEFAULT 0
        CHECK (edad_minima >= 0),
    jugadores_min INTEGER,
    jugadores_max INTEGER,
    duracion_minutos INTEGER,
    id_categoria INTEGER NOT NULL,
    disponibilidad TEXT NOT NULL DEFAULT 'ACTIVO'
        CHECK (disponibilidad IN ('ACTIVO', 'INACTIVO')),

    CHECK (jugadores_min IS NULL OR jugadores_min > 0),
    CHECK (jugadores_max IS NULL OR jugadores_max > 0),
    CHECK (
        jugadores_min IS NULL
        OR jugadores_max IS NULL
        OR jugadores_max >= jugadores_min
    ),
    CHECK (duracion_minutos IS NULL OR duracion_minutos > 0),

    FOREIGN KEY (id_categoria)
        REFERENCES categoria(id_categoria)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- ============================================================
-- 5. DETALLE_CARRITO
-- ============================================================

CREATE TABLE IF NOT EXISTS detalle_carrito (
    id_carrito INTEGER NOT NULL,
    id_producto INTEGER NOT NULL,
    cantidad INTEGER NOT NULL CHECK (cantidad > 0),

    PRIMARY KEY (id_carrito, id_producto),

    FOREIGN KEY (id_carrito)
        REFERENCES carrito(id_carrito)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    FOREIGN KEY (id_producto)
        REFERENCES producto(id_producto)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- ============================================================
-- 6. PRODUCTO_IMAGEN
-- ============================================================

CREATE TABLE IF NOT EXISTS producto_imagen (
    id_imagen INTEGER PRIMARY KEY AUTOINCREMENT,
    id_producto INTEGER NOT NULL,
    url_imagen TEXT NOT NULL,
    es_principal INTEGER NOT NULL DEFAULT 0
        CHECK (es_principal IN (0, 1)),
    orden INTEGER NOT NULL DEFAULT 0
        CHECK (orden >= 0),

    FOREIGN KEY (id_producto)
        REFERENCES producto(id_producto)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_producto_imagen_principal
    ON producto_imagen(id_producto)
    WHERE es_principal = 1;

-- ============================================================
-- 7. CATEGORIA
-- ============================================================

CREATE TABLE IF NOT EXISTS categoria (
    id_categoria INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL COLLATE NOCASE UNIQUE,
    descripcion TEXT,
    activo INTEGER NOT NULL DEFAULT 1
        CHECK (activo IN (0, 1))
);

-- ============================================================
-- 8. PEDIDO
-- ============================================================

CREATE TABLE IF NOT EXISTS pedido (
    id_pedido INTEGER PRIMARY KEY AUTOINCREMENT,
    id_usuario INTEGER NOT NULL,
    fecha_pedido TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estado TEXT NOT NULL DEFAULT 'PENDIENTE'
        CHECK (estado IN (
            'PENDIENTE',
            'PROCESANDO',
            'ENVIADO',
            'ENTREGADO',
            'CANCELADO'
        )),
    subtotal REAL NOT NULL CHECK (subtotal >= 0),
    costo_envio REAL NOT NULL DEFAULT 0
        CHECK (costo_envio >= 0),
    total REAL NOT NULL CHECK (total >= 0),

    CHECK (total = subtotal + costo_envio),

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- ============================================================
-- 9. DETALLE_PEDIDO
-- ============================================================

CREATE TABLE IF NOT EXISTS detalle_pedido (
    id_pedido INTEGER NOT NULL,
    id_producto INTEGER NOT NULL,
    cantidad INTEGER NOT NULL CHECK (cantidad > 0),
    precio_unitario REAL NOT NULL CHECK (precio_unitario >= 0),

    PRIMARY KEY (id_pedido, id_producto),

    FOREIGN KEY (id_pedido)
        REFERENCES pedido(id_pedido)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    FOREIGN KEY (id_producto)
        REFERENCES producto(id_producto)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- ============================================================
-- 10. DIRECCION_PEDIDO
-- Conserva una copia de la dirección utilizada en la compra.
-- ============================================================

CREATE TABLE IF NOT EXISTS direccion_pedido (
    id_direccion_pedido INTEGER PRIMARY KEY AUTOINCREMENT,
    id_pedido INTEGER NOT NULL UNIQUE,
    nombre_receptor TEXT NOT NULL,
    telefono TEXT NOT NULL,
    calle TEXT NOT NULL,
    numero TEXT NOT NULL,
    colonia TEXT NOT NULL,
    ciudad TEXT NOT NULL,
    estado TEXT NOT NULL,
    codigo_postal TEXT NOT NULL,
    referencias TEXT,

    FOREIGN KEY (id_pedido)
        REFERENCES pedido(id_pedido)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- ============================================================
-- 11. PAGO
-- Pagos con PayPal (sandbox) y en efectivo contra entrega.-- ============================================================
-- ============================================================

CREATE TABLE IF NOT EXISTS pago (
    id_pago INTEGER PRIMARY KEY AUTOINCREMENT,
    id_pedido INTEGER NOT NULL,
    metodo TEXT NOT NULL
        CHECK (metodo IN (
            'TARJETA',
            'TRANSFERENCIA',
            'EFECTIVO',
            'SIMULADO',
            'PAYPAL'
        )),
    monto REAL NOT NULL CHECK (monto >= 0),
    estado TEXT NOT NULL DEFAULT 'PENDIENTE'
        CHECK (estado IN (
            'PENDIENTE',
            'APROBADO',
            'RECHAZADO',
            'REEMBOLSADO'
        )),
    fecha_pago TEXT,
    referencia TEXT,

    FOREIGN KEY (id_pedido)
        REFERENCES pedido(id_pedido)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- ============================================================
-- 12. RESENA
-- ============================================================

CREATE TABLE IF NOT EXISTS resena (
    id_resena INTEGER PRIMARY KEY AUTOINCREMENT,
    id_usuario INTEGER NOT NULL,
    id_producto INTEGER NOT NULL,
    calificacion INTEGER NOT NULL
        CHECK (calificacion BETWEEN 1 AND 5),
    comentario TEXT,
    fecha TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    activo INTEGER NOT NULL DEFAULT 1
        CHECK (activo IN (0, 1)),

    UNIQUE (id_usuario, id_producto),

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    FOREIGN KEY (id_producto)
        REFERENCES producto(id_producto)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);

-- ============================================================
-- INDICES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_direccion_usuario
    ON direccion(id_usuario);

CREATE INDEX IF NOT EXISTS idx_pedido_usuario_fecha
    ON pedido(id_usuario, fecha_pedido);

CREATE INDEX IF NOT EXISTS idx_pedido_estado_fecha
    ON pedido(estado, fecha_pedido);

CREATE INDEX IF NOT EXISTS idx_producto_precio
    ON producto(precio);

CREATE INDEX IF NOT EXISTS idx_producto_disponibilidad
    ON producto(disponibilidad);

CREATE INDEX IF NOT EXISTS idx_producto_edad
    ON producto(edad_minima);

CREATE INDEX IF NOT EXISTS idx_producto_jugadores
    ON producto(jugadores_min, jugadores_max);

CREATE INDEX IF NOT EXISTS idx_producto_duracion
    ON producto(duracion_minutos);

CREATE INDEX IF NOT EXISTS idx_producto_nombre
    ON producto(nombre);

CREATE INDEX IF NOT EXISTS idx_producto_categoria
    ON producto(id_categoria);

CREATE INDEX IF NOT EXISTS idx_detalle_carrito_producto
    ON detalle_carrito(id_producto);

CREATE INDEX IF NOT EXISTS idx_detalle_pedido_producto
    ON detalle_pedido(id_producto);

CREATE INDEX IF NOT EXISTS idx_pago_pedido
    ON pago(id_pedido);

CREATE INDEX IF NOT EXISTS idx_resena_producto
    ON resena(id_producto);

