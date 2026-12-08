from datetime import datetime, timedelta


# Nombres de los dias y meses
DIAS = [
    "Lunes", "Martes", "Miercoles", "Jueves",
    "Viernes", "Sabado", "Domingo"
]

MESES = [
    "Enero", "Febrero", "Marzo", "Abril",
    "Mayo", "Junio", "Julio", "Agosto",
    "Septiembre", "Octubre", "Noviembre", "Diciembre"
]

# SQLite guarda las fechas en UTC; Hermosillo es UTC-7 todo el año.
DIFERENCIA_HORARIA = timedelta(hours=-7)


# Convertir la fecha UTC del pedido a la fecha local
def fecha_local(fecha_texto):
    fecha_utc = datetime.strptime(fecha_texto, "%Y-%m-%d %H:%M:%S")
    return (fecha_utc + DIFERENCIA_HORARIA).date()


# Transformar clientes
def transformar_clientes(clientes):
    resultado = []

    for cliente in clientes:
        resultado.append({
            "id_usuario_origen": cliente["id_usuario"],
            "nombre": cliente["nombre"],
            "apellido": cliente["apellido"],
            "correo": cliente["correo"],
            "telefono": cliente["telefono"],
            "ciudad": cliente["ciudad"],
            "rol": cliente["rol"],
            "fecha_registro": cliente["fecha_registro"],
            "activo": cliente["activo"]
        })

    return resultado


# Transformar productos
def transformar_productos(productos):
    resultado = []

    for producto in productos:
        resultado.append({
            "id_producto_origen": producto["id_producto"],
            "nombre": producto["nombre"],
            "descripcion": producto["descripcion"],
            "id_categoria_origen": producto["id_categoria"],
            "categoria": producto["categoria"],
            "tipo_producto": None,
            "edad_recomendada": producto["edad_minima"],
            "jugadores_min": producto["jugadores_min"],
            "jugadores_max": producto["jugadores_max"],
            "duracion_minutos": producto["duracion_minutos"],
            "precio_actual": producto["precio"],
            "disponibilidad": producto["disponibilidad"]
        })

    return resultado


# Transformar fechas para Dimension_Tiempo
def transformar_tiempos(ventas):
    resultado = {}

    for venta in ventas:
        fecha = fecha_local(venta["fecha_pedido"])
        fecha_texto = fecha.strftime("%Y-%m-%d")

        if fecha_texto not in resultado:
            resultado[fecha_texto] = {
                "fecha": fecha_texto,
                "dia": fecha.day,
                "nombre_dia": DIAS[fecha.weekday()],
                "mes": fecha.month,
                "nombre_mes": MESES[fecha.month - 1],
                "trimestre": (fecha.month - 1) // 3 + 1,
                "anio": fecha.year,
                "semana_anio": fecha.isocalendar().week,
                "es_fin_semana": 1 if fecha.weekday() >= 5 else 0
            }

    return list(resultado.values())


# Transformar ventas
def transformar_ventas(ventas):
    resultado = []

    for venta in ventas:
        importe = venta["cantidad"] * venta["precio_unitario"]

        resultado.append({
            "id_pedido_origen": venta["id_pedido"],
            "id_usuario_origen": venta["id_usuario"],
            "id_producto_origen": venta["id_producto"],
            "fecha": fecha_local(venta["fecha_pedido"]).strftime("%Y-%m-%d"),
            "cantidad": venta["cantidad"],
            "precio_unitario": venta["precio_unitario"],
            "descuento": 0,
            "importe_total": round(importe, 2)
        })

    return resultado