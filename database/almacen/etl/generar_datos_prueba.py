import sqlite3
import random
from datetime import datetime, timedelta

from conexion import RUTA_OLTP

# Usa la misma base que DB_PATH del .env, pero solo si es una base demo.
RUTA_BD = RUTA_OLTP

# Configuración de los datos de prueba
CANTIDAD_PEDIDOS = 250
CANTIDAD_DETALLES = 997

random.seed(42)


def generar_datos():
    # Protección: nunca generar datos falsos en la base real de la tienda.
    if "demo" not in RUTA_BD.name.lower():
        print(f"Base actual: {RUTA_BD}")
        print("Cancelado: solo se pueden generar datos en una base cuyo nombre contenga 'demo'.")
        return

    if not RUTA_BD.exists():
        print(f"No existe la base demo: {RUTA_BD}")
        return

    print(f"Generando datos de prueba en: {RUTA_BD}")

    conexion = sqlite3.connect(RUTA_BD)
    conexion.execute("PRAGMA foreign_keys = ON")

    try:
        cursor = conexion.cursor()

        # Evitar ejecutar el generador más de una vez
        referencias = cursor.execute("""
            SELECT COUNT(*)
            FROM pago
            WHERE referencia LIKE 'ETL-PRUEBA-%'
        """).fetchone()[0]

        if referencias > 0:
            raise ValueError(
                "Ya existen pedidos de prueba. "
                "No se generarán duplicados."
            )

        # Obtener clientes
        clientes = cursor.execute("""
            SELECT id_usuario
            FROM usuario
            WHERE rol = 'CLIENTE'
        """).fetchall()

        # Obtener productos activos
        productos = cursor.execute("""
            SELECT id_producto, precio
            FROM producto
            WHERE disponibilidad = 'ACTIVO'
        """).fetchall()

        # Obtener dirección principal del primer cliente
        direccion = cursor.execute("""
            SELECT nombre_receptor, telefono, calle,
                   numero, colonia, ciudad, estado,
                   codigo_postal, referencias
            FROM direccion
            WHERE id_usuario = 1
            ORDER BY es_principal DESC
            LIMIT 1
        """).fetchone()

        if len(clientes) < 2:
            raise ValueError("Se necesitan al menos dos clientes.")

        if len(productos) != 10:
            raise ValueError("Se esperaban exactamente 10 productos.")

        if not direccion:
            raise ValueError("El cliente 1 no tiene dirección registrada.")

        # Distribuir 997 detalles entre 250 pedidos:
        # 247 pedidos con 4 detalles y 3 pedidos con 3.
        detalles_por_pedido = [4] * 247 + [3] * 3
        random.shuffle(detalles_por_pedido)

        fecha_inicio = datetime(2026, 6, 1)
        fecha_fin = datetime(2026, 11, 16)
        rango_dias = (fecha_fin - fecha_inicio).days

        total_detalles = 0

        for numero in range(1, CANTIDAD_PEDIDOS + 1):

            id_usuario = random.choice(clientes)[0]

            # Generar fecha aleatoria en hora local
            fecha_local = fecha_inicio + timedelta(
                days=random.randint(0, rango_dias),
                hours=random.randint(8, 21),
                minutes=random.randint(0, 59)
            )

            # Guardar en UTC, igual que CURRENT_TIMESTAMP de SQLite (Hermosillo = UTC-7)
            fecha = fecha_local + timedelta(hours=7)

            cantidad_detalles = detalles_por_pedido[numero - 1]

            # Seleccionar productos diferentes
            seleccionados = random.sample(
                productos,
                cantidad_detalles
            )

            subtotal = 0
            detalles = []

            for producto in seleccionados:
                id_producto, precio = producto
                cantidad = random.randint(1, 2)

                detalles.append((
                    id_producto,
                    cantidad,
                    precio
                ))

                subtotal += precio * cantidad

            costo_envio = 80.0
            total = subtotal + costo_envio

            # Insertar pedido
            cursor.execute("""
                INSERT INTO pedido (
                    id_usuario, fecha_pedido, estado,
                    subtotal, costo_envio, total
                )
                VALUES (?, ?, ?, ?, ?, ?)
            """, (
                id_usuario,
                fecha.strftime("%Y-%m-%d %H:%M:%S"),
                "ENTREGADO",
                subtotal,
                costo_envio,
                total
            ))

            id_pedido = cursor.lastrowid

            # Insertar detalles del pedido
            for id_producto, cantidad, precio in detalles:
                cursor.execute("""
                    INSERT INTO detalle_pedido (
                        id_pedido, id_producto,
                        cantidad, precio_unitario
                    )
                    VALUES (?, ?, ?, ?)
                """, (
                    id_pedido,
                    id_producto,
                    cantidad,
                    precio
                ))

                total_detalles += 1

            # Preparar dirección de envío
            if id_usuario == 1:
                datos_direccion = direccion
            else:
                datos_direccion = (
                    "Cliente de prueba",
                    "0000000000",
                    "Calle de Prueba",
                    "100",
                    "Colonia de Prueba",
                    "Moctezuma",
                    "Sonora",
                    "84560",
                    "Dirección ficticia para pruebas ETL"
                )

            # Insertar dirección del pedido
            cursor.execute("""
                INSERT INTO direccion_pedido (
                    id_pedido, nombre_receptor, telefono,
                    calle, numero, colonia, ciudad,
                    estado, codigo_postal, referencias
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (id_pedido, *datos_direccion))

            # Insertar pago aprobado
            cursor.execute("""
                INSERT INTO pago (
                    id_pedido, metodo, monto,
                    estado, fecha_pago, referencia
                )
                VALUES (?, ?, ?, ?, ?, ?)
            """, (
                id_pedido,
                "SIMULADO",
                total,
                "APROBADO",
                fecha.strftime("%Y-%m-%d %H:%M:%S"),
                f"ETL-PRUEBA-{numero:03d}"
            ))

        # Verificar cantidad exacta de detalles generados
        if total_detalles != CANTIDAD_DETALLES:
            raise ValueError(
                f"Se esperaban {CANTIDAD_DETALLES} detalles, "
                f"pero se generaron {total_detalles}."
            )

        # Confirmar todos los cambios
        conexion.commit()

        print("\nGeneración completada correctamente.")
        print(f"Pedidos nuevos: {CANTIDAD_PEDIDOS}")
        print(f"Detalles nuevos: {total_detalles}")

    except Exception as error:
        conexion.rollback()
        print("\nError durante la generación.")
        print("Se revirtieron todos los cambios.")
        print(f"Detalle: {error}")

    finally:
        conexion.close()


if __name__ == "__main__":
    generar_datos()