
from conexion import conectar_olap


def cargar_datos(clientes, productos, tiempos, ventas):
    conexion = conectar_olap()

    try:
        cursor = conexion.cursor()

        # 1. Cargar Dimension_Tiempo
        for tiempo in tiempos:
            cursor.execute("""
                INSERT OR IGNORE INTO Dimension_Tiempo (
                    fecha, dia, nombre_dia, mes, nombre_mes,
                    trimestre, anio, semana_anio, es_fin_semana
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                tiempo["fecha"],
                tiempo["dia"],
                tiempo["nombre_dia"],
                tiempo["mes"],
                tiempo["nombre_mes"],
                tiempo["trimestre"],
                tiempo["anio"],
                tiempo["semana_anio"],
                tiempo["es_fin_semana"]
            ))

        print("Dimension_Tiempo cargada")


        # 2. Cargar Dimension_Cliente
        for cliente in clientes:
            cursor.execute("""
                INSERT OR IGNORE INTO Dimension_Cliente (
                    id_usuario_origen, nombre, apellido, correo,
                    telefono, ciudad, rol, fecha_registro, activo
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                cliente["id_usuario_origen"],
                cliente["nombre"],
                cliente["apellido"],
                cliente["correo"],
                cliente["telefono"],
                cliente["ciudad"],
                cliente["rol"],
                cliente["fecha_registro"],
                cliente["activo"]
            ))

        print("Dimension_Cliente cargada")


        # 3. Cargar Dimension_Producto
        for producto in productos:
            cursor.execute("""
                INSERT OR IGNORE INTO Dimension_Producto (
                    id_producto_origen, nombre, descripcion,
                    id_categoria_origen, categoria, tipo_producto,
                    edad_recomendada, jugadores_min, jugadores_max,
                    duracion_minutos, precio_actual, disponibilidad
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                producto["id_producto_origen"],
                producto["nombre"],
                producto["descripcion"],
                producto["id_categoria_origen"],
                producto["categoria"],
                producto["tipo_producto"],
                producto["edad_recomendada"],
                producto["jugadores_min"],
                producto["jugadores_max"],
                producto["duracion_minutos"],
                producto["precio_actual"],
                producto["disponibilidad"]
            ))

        print("Dimension_Producto cargada")


        # 4. Cargar Hecho_Ventas
        for venta in ventas:

            # Obtener llave de tiempo
            cursor.execute("""
                SELECT tiempo_key
                FROM Dimension_Tiempo
                WHERE fecha = ?
            """, (venta["fecha"],))

            tiempo_key = cursor.fetchone()["tiempo_key"]

            # Obtener llave del cliente
            cursor.execute("""
                SELECT cliente_key
                FROM Dimension_Cliente
                WHERE id_usuario_origen = ?
            """, (venta["id_usuario_origen"],))

            cliente_key = cursor.fetchone()["cliente_key"]

            # Obtener llave del producto
            cursor.execute("""
                SELECT producto_key
                FROM Dimension_Producto
                WHERE id_producto_origen = ?
            """, (venta["id_producto_origen"],))

            producto_key = cursor.fetchone()["producto_key"]

            # Insertar venta
            cursor.execute("""
                INSERT OR IGNORE INTO Hecho_Ventas (
                    tiempo_key, cliente_key, producto_key,
                    id_pedido_origen, id_producto_origen,
                    cantidad, precio_unitario, descuento, importe_total
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                tiempo_key,
                cliente_key,
                producto_key,
                venta["id_pedido_origen"],
                venta["id_producto_origen"],
                venta["cantidad"],
                venta["precio_unitario"],
                venta["descuento"],
                venta["importe_total"]
            ))

        conexion.commit()
        print("Hecho_Ventas cargada")

        print("\nCarga finalizada correctamente")

    except Exception as error:
        conexion.rollback()
        print("Error durante la carga:", error)

    finally:
        conexion.close()
