from conexion import conectar_oltp


CONSULTA_CLIENTES = """
    SELECT
        u.id_usuario,
        u.nombre,
        u.apellido,
        u.correo,
        u.telefono,
        d.ciudad,
        u.rol,
        u.fecha_registro,
        u.activo
    FROM usuario u
    LEFT JOIN direccion d
        ON u.id_usuario = d.id_usuario
        AND d.es_principal = 1
"""

CONSULTA_PRODUCTOS = """
    SELECT
        p.id_producto,
        p.nombre,
        p.descripcion,
        p.id_categoria,
        c.nombre AS categoria,
        p.edad_minima,
        p.jugadores_min,
        p.jugadores_max,
        p.duracion_minutos,
        p.precio,
        p.disponibilidad
    FROM producto p
    INNER JOIN categoria c
        ON p.id_categoria = c.id_categoria
"""

# Solo pedidos no cancelados y con pago aprobado.
CONSULTA_VENTAS = """
    SELECT
        pe.id_pedido,
        pe.id_usuario,
        pe.fecha_pedido,
        dp.id_producto,
        dp.cantidad,
        dp.precio_unitario
    FROM pedido pe
    INNER JOIN detalle_pedido dp
        ON pe.id_pedido = dp.id_pedido
    WHERE pe.estado != 'CANCELADO'
    AND EXISTS (
        SELECT 1
        FROM pago pa
        WHERE pa.id_pedido = pe.id_pedido
        AND pa.estado = 'APROBADO'
    )
"""


# Extraer todo dentro de una sola transacción de lectura,
# para que clientes, productos y ventas sean de la misma "foto".
def extraer_todo():
    conexion = conectar_oltp()

    try:
        conexion.execute("BEGIN")

        datos = {
            "clientes": conexion.execute(CONSULTA_CLIENTES).fetchall(),
            "productos": conexion.execute(CONSULTA_PRODUCTOS).fetchall(),
            "ventas": conexion.execute(CONSULTA_VENTAS).fetchall()
        }

        conexion.execute("COMMIT")

        return datos
    finally:
        conexion.close()