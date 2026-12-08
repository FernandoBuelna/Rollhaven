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


-- ============================================================
-- DATOS INICIALES DE ROLLHAVEN
-- Categorías, productos e imágenes
-- ============================================================

-- ============================================================
-- 1. CATEGORIAS
-- ============================================================

INSERT OR IGNORE INTO categoria
(id_categoria, nombre, descripcion, activo)
VALUES
(1, 'Dados', 'Dados poliédricos y accesorios para juegos de rol.', 1),
(2, 'Accesorios', 'Accesorios y herramientas para partidas de rol.', 1),
(3, 'Manuales', 'Manuales, libros y guías para juegos de rol.', 1),
(4, 'Miniaturas', 'Miniaturas y figuras para representar aventuras.', 1),
(5, 'Juegos de rol', 'Juegos de rol de fantasía y aventuras.', 1),
(6, 'Mapas y terrenos', 'Mapas y escenarios para aventuras de rol.', 1),
(7, 'Rol futurista', 'Productos para campañas de ciencia ficción.', 1);

-- ============================================================
-- 2. PRODUCTOS
-- ============================================================

INSERT OR IGNORE INTO producto
(id_producto, nombre, descripcion, precio, stock,
 edad_minima, jugadores_min, jugadores_max,
 duracion_minutos, id_categoria, disponibilidad)
VALUES

(1,
'Set de Dados del Aventurero',
'Set de dados poliédricos para tus aventuras de rol. Incluye dados de diferentes caras para utilizar en múltiples sistemas de juego.',
349, 18, 12, 1, 1, NULL, 1, 'ACTIVO'),

(2,
'Kit del Director de Juego',
'Kit esencial para dirigir partidas de rol, con accesorios pensados para organizar encuentros y mantener la aventura bajo control.',
799, 10, 14, 2, 8, NULL, 2, 'ACTIVO'),

(3,
'Manual del Aventurero',
'Manual de referencia para jugadores que desean crear personajes, explorar mundos fantásticos y participar en nuevas aventuras.',
899, 12, 12, 2, 6, NULL, 3, 'ACTIVO'),

(4,
'Set de Dados Dragón',
'Set de dados de edición especial inspirado en criaturas legendarias. Una pieza ideal para cualquier aventurero.',
499, 8, 12, 1, 1, NULL, 1, 'ACTIVO'),

(5,
'Miniaturas de Aventureros',
'Colección de miniaturas para representar a los aventureros de tu grupo durante las partidas.',
649, 15, 12, NULL, NULL, NULL, 4, 'ACTIVO'),

(6,
'Pantalla del Director',
'Pantalla plegable para el director de juego, ideal para mantener tus notas y referencias fuera de la vista de los jugadores.',
749, 7, 14, 2, 8, NULL, 2, 'ACTIVO'),

(7,
'Mapa del Reino Perdido',
'Mapa de fantasía para planificar viajes, descubrir territorios y representar escenarios durante tus aventuras.',
299, 20, 12, 2, 8, NULL, 2, 'ACTIVO'),

(8,
'Crónicas del Reino',
'Juego de rol de fantasía medieval donde un grupo de aventureros deberá enfrentarse a criaturas, misterios y peligros.',
999, 6, 14, 3, 7, 180, 5, 'ACTIVO'),

(9,
'Horizonte Estelar',
'Juego de rol de ciencia ficción en el que los jugadores exploran sistemas desconocidos, colonias lejanas y mundos inexplorados.',
1099, 5, 14, 3, 6, 150, 7, 'ACTIVO'),

(10,
'Dados de Neón Galáctico',
'Set de dados con estética futurista para campañas de ciencia ficción, exploración espacial y aventuras tecnológicas.',
449, 9, 12, 1, 1, NULL, 7, 'ACTIVO');

-- ============================================================
-- 3. IMAGENES DE PRODUCTOS
-- ============================================================

INSERT OR IGNORE INTO producto_imagen
(id_producto, url_imagen, es_principal, orden)
VALUES

(1,
'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=900&q=80',
1, 1),

(2,
'/assets/kit-director-juego.webp',
1, 1),

(3,
'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=900&q=80',
1, 1),

(4,
'https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?auto=format&fit=crop&w=900&q=80',
1, 1),

(5,
'/assets/miniaturas-aventureros.jpg',
1, 1),

(6,
'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=900&q=80',
1, 1),

(7,
'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=900&q=80',
1, 1),

(8,
'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80',
1, 1),

(9,
'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=900&q=80',
1, 1),

(10,
'https://images.unsplash.com/photo-1516339901601-2e1b62dc0c45?auto=format&fit=crop&w=900&q=80',
1, 1);

-- ============================================================
-- FIN DE LOS DATOS INICIALES
-- ============================================================
