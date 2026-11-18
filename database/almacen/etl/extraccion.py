
from conexion import conectar_oltp


# Extraer clientes
def extraer_clientes():
    conexion = conectar_oltp()

    consulta = """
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
        WHERE u.rol = 'CLIENTE'
    """

    datos = conexion.execute(consulta).fetchall()
    conexion.close()

    return datos


# Extraer productos
def extraer_productos():
    conexion = conectar_oltp()

    consulta = """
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

    datos = conexion.execute(consulta).fetchall()
    conexion.close()

    return datos


# Extraer ventas
def extraer_ventas():
    conexion = conectar_oltp()

    consulta = """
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

    datos = conexion.execute(consulta).fetchall()
    conexion.close()

    return datos
