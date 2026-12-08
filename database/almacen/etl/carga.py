from conexion import conectar_olap


def obtener_llave(cursor, consulta, valor, descripcion):
    fila = cursor.execute(consulta, (valor,)).fetchone()

    if fila is None:
        raise ValueError(f"No se encontró {descripcion} {valor} en el Data Warehouse.")

    return fila[0]


def cargar_datos(clientes, productos, tiempos, ventas):
    conexion = conectar_olap()

    try:
        cursor = conexion.cursor()
        cursor.execute("BEGIN IMMEDIATE")

        # 1. Dimension_Tiempo: las fechas no cambian, solo se agregan nuevas.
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

        # 2. Dimension_Cliente: inserta nuevos y actualiza los existentes.
        for cliente in clientes:
            cursor.execute("""
                INSERT INTO Dimension_Cliente (
                    id_usuario_origen, nombre, apellido, correo,
                    telefono, ciudad, rol, fecha_registro, activo
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (id_usuario_origen) DO UPDATE SET
                    nombre = excluded.nombre,
                    apellido = excluded.apellido,
                    correo = excluded.correo,
                    telefono = excluded.telefono,
                    ciudad = excluded.ciudad,
                    rol = excluded.rol,
                    fecha_registro = excluded.fecha_registro,
                    activo = excluded.activo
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

        # 3. Dimension_Producto: inserta nuevos y actualiza los existentes.
        for producto in productos:
            cursor.execute("""
                INSERT INTO Dimension_Producto (
                    id_producto_origen, nombre, descripcion,
                    id_categoria_origen, categoria, tipo_producto,
                    edad_recomendada, jugadores_min, jugadores_max,
                    duracion_minutos, precio_actual, disponibilidad
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (id_producto_origen) DO UPDATE SET
                    nombre = excluded.nombre,
                    descripcion = excluded.descripcion,
                    id_categoria_origen = excluded.id_categoria_origen,
                    categoria = excluded.categoria,
                    tipo_producto = excluded.tipo_producto,
                    edad_recomendada = excluded.edad_recomendada,
                    jugadores_min = excluded.jugadores_min,
                    jugadores_max = excluded.jugadores_max,
                    duracion_minutos = excluded.duracion_minutos,
                    precio_actual = excluded.precio_actual,
                    disponibilidad = excluded.disponibilidad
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

        # 4. Hecho_Ventas: se reemplaza completo en cada ejecución.
        # Así no hay duplicados y desaparecen los pedidos cancelados después.
        cursor.execute("DELETE FROM Hecho_Ventas")

        for venta in ventas:
            tiempo_key = obtener_llave(
                cursor,
                "SELECT tiempo_key FROM Dimension_Tiempo WHERE fecha = ?",
                venta["fecha"],
                "la fecha"
            )

            cliente_key = obtener_llave(
                cursor,
                "SELECT cliente_key FROM Dimension_Cliente WHERE id_usuario_origen = ?",
                venta["id_usuario_origen"],
                "el cliente"
            )

            producto_key = obtener_llave(
                cursor,
                "SELECT producto_key FROM Dimension_Producto WHERE id_producto_origen = ?",
                venta["id_producto_origen"],
                "el producto"
            )

            cursor.execute("""
                INSERT INTO Hecho_Ventas (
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

        print("Hecho_Ventas cargada")

        conexion.commit()

        return {
            "tiempos": len(tiempos),
            "clientes": len(clientes),
            "productos": len(productos),
            "ventas": len(ventas)
        }

    except Exception:
        conexion.rollback()
        raise

    finally:
        conexion.close()