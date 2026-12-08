-- Granularidad de Hecho_Ventas:
-- Una fila por producto incluido en un pedido.
--

PRAGMA foreign_keys = ON;

BEGIN IMMEDIATE;

-- 1. DIMENSION_TIEMPO
-- Una fila por cada fecha del calendario.

CREATE TABLE IF NOT EXISTS Dimension_Tiempo (
    tiempo_key      INTEGER PRIMARY KEY,
    fecha           TEXT NOT NULL UNIQUE, -- YYYY-MM-DD
    dia             INTEGER NOT NULL CHECK (dia BETWEEN 1 AND 31),
    nombre_dia      TEXT NOT NULL,
    mes             INTEGER NOT NULL CHECK (mes BETWEEN 1 AND 12),
    nombre_mes      TEXT NOT NULL,
    trimestre       INTEGER NOT NULL CHECK (trimestre BETWEEN 1 AND 4),
    anio            INTEGER NOT NULL,
    semana_anio     INTEGER NOT NULL CHECK (semana_anio BETWEEN 0 AND 53),
    es_fin_semana   INTEGER NOT NULL DEFAULT 0
                    CHECK (es_fin_semana IN (0, 1))
);

-- 2. DIMENSION_CLIENTE
-- id_usuario_origen conserva la referencia al OLTP.
-- ciudad se obtiene de la direccion principal del cliente

CREATE TABLE IF NOT EXISTS Dimension_Cliente (
    cliente_key        INTEGER PRIMARY KEY AUTOINCREMENT,
    id_usuario_origen  INTEGER NOT NULL UNIQUE,
    nombre             TEXT NOT NULL,
    apellido           TEXT NOT NULL,
    correo             TEXT NOT NULL,
    telefono           TEXT,
    ciudad             TEXT,
    rol                TEXT NOT NULL,
    fecha_registro     TEXT,
    activo             INTEGER NOT NULL CHECK (activo IN (0, 1))
);

-- 3. DIMENSION_PRODUCTO
-- Incluye atributos descriptivos para analizar por producto,
-- categoria, edad recomendada, jugadores y duracion.

CREATE TABLE IF NOT EXISTS Dimension_Producto (
    producto_key        INTEGER PRIMARY KEY AUTOINCREMENT,
    id_producto_origen  INTEGER NOT NULL UNIQUE,
    nombre              TEXT NOT NULL,
    descripcion         TEXT,
    id_categoria_origen INTEGER,
    categoria           TEXT NOT NULL,
    tipo_producto       TEXT,
    edad_recomendada    INTEGER,
    jugadores_min       INTEGER,
    jugadores_max       INTEGER,
    duracion_minutos    INTEGER,
    precio_actual       REAL NOT NULL CHECK (precio_actual >= 0),
    disponibilidad      TEXT NOT NULL
);

-- 4. HECHO_VENTAS
-- Granularidad: una fila por producto dentro de un pedido.

CREATE TABLE IF NOT EXISTS Hecho_Ventas (
    venta_key           INTEGER PRIMARY KEY AUTOINCREMENT,

    tiempo_key          INTEGER NOT NULL,
    cliente_key         INTEGER NOT NULL,
    producto_key        INTEGER NOT NULL,

    id_pedido_origen    INTEGER NOT NULL,
    id_producto_origen  INTEGER NOT NULL,

    cantidad            INTEGER NOT NULL CHECK (cantidad > 0),
    precio_unitario     REAL NOT NULL CHECK (precio_unitario >= 0),
    descuento           REAL NOT NULL DEFAULT 0
                        CHECK (descuento >= 0),
    importe_total       REAL NOT NULL CHECK (importe_total >= 0),

    CONSTRAINT uq_Hecho_Ventas_linea
        UNIQUE (id_pedido_origen, id_producto_origen),

    FOREIGN KEY (tiempo_key)
        REFERENCES Dimension_Tiempo(tiempo_key),

    FOREIGN KEY (cliente_key)
        REFERENCES Dimension_Cliente(cliente_key),

    FOREIGN KEY (producto_key)
        REFERENCES Dimension_Producto(producto_key)
);

CREATE INDEX IF NOT EXISTS idx_hecho_ventas_tiempo
    ON Hecho_Ventas(tiempo_key);

CREATE INDEX IF NOT EXISTS idx_hecho_ventas_cliente
    ON Hecho_Ventas(cliente_key);

CREATE INDEX IF NOT EXISTS idx_hecho_ventas_producto
    ON Hecho_Ventas(producto_key);

CREATE INDEX IF NOT EXISTS idx_hecho_ventas_pedido
    ON Hecho_Ventas(id_pedido_origen);

CREATE INDEX IF NOT EXISTS idx_dimension_producto_categoria
    ON Dimension_Producto(categoria);

CREATE INDEX IF NOT EXISTS idx_dimension_tiempo_anio_mes
    ON Dimension_Tiempo(anio, mes);

-- 6. DATA MART DE VENTAS
-- Vista que reune hechos y dimensiones para analisis general.

DROP VIEW IF EXISTS DM_Ventas;

CREATE VIEW DM_Ventas AS
SELECT
    h.venta_key,
    h.id_pedido_origen AS id_pedido,

    t.tiempo_key,
    t.fecha,
    t.dia,
    t.nombre_dia,
    t.mes,
    t.nombre_mes,
    t.trimestre,
    t.anio,

    c.cliente_key,
    c.id_usuario_origen AS id_cliente,
    c.nombre || ' ' || c.apellido AS cliente,
    c.correo,
    c.telefono,
    c.ciudad,

    p.producto_key,
    p.id_producto_origen AS id_producto,
    p.nombre AS producto,
    p.categoria,
    p.tipo_producto,

    h.cantidad,
    h.precio_unitario,
    h.descuento,
    h.importe_total

FROM Hecho_Ventas h
INNER JOIN Dimension_Tiempo t
    ON t.tiempo_key = h.tiempo_key
INNER JOIN Dimension_Cliente c
    ON c.cliente_key = h.cliente_key
INNER JOIN Dimension_Producto p
    ON p.producto_key = h.producto_key;

-- 7. DATA MART DE PRODUCTOS
-- Resumen de unidades, pedidos e ingresos por producto.

DROP VIEW IF EXISTS DM_Productos;

CREATE VIEW DM_Productos AS
SELECT
    p.id_producto_origen AS id_producto,
    p.nombre AS producto,
    p.categoria,
    p.tipo_producto,
    SUM(h.cantidad) AS unidades_vendidas,
    COUNT(DISTINCT h.id_pedido_origen) AS pedidos,
    ROUND(SUM(h.importe_total), 2) AS ingresos

FROM Hecho_Ventas h
INNER JOIN Dimension_Producto p
    ON p.producto_key = h.producto_key

GROUP BY
    p.id_producto_origen,
    p.nombre,
    p.categoria,
    p.tipo_producto;

-- 8. DATA MART DE CLIENTES
-- Resumen de compras e ingresos por cliente.

DROP VIEW IF EXISTS DM_Clientes;

CREATE VIEW DM_Clientes AS
SELECT
    c.id_usuario_origen AS id_cliente,
    c.nombre || ' ' || c.apellido AS cliente,
    c.correo,
    c.telefono,
    c.ciudad,
    COUNT(DISTINCT h.id_pedido_origen) AS pedidos,
    SUM(h.cantidad) AS unidades_compradas,
    ROUND(SUM(h.importe_total), 2) AS total_comprado

FROM Hecho_Ventas h
INNER JOIN Dimension_Cliente c
    ON c.cliente_key = h.cliente_key

GROUP BY
    c.id_usuario_origen,
    c.nombre,
    c.apellido,
    c.correo,
    c.telefono,
    c.ciudad;

COMMIT;
