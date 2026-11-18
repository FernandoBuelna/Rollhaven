
from conexion import conectar_olap

conexion = conectar_olap()
cursor = conexion.cursor()

print("===== VALIDACION DEL DATA WAREHOUSE =====")

# Revisar cantidad de registros
tablas = [
    "Dimension_Cliente",
    "Dimension_Producto",
    "Dimension_Tiempo",
    "Hecho_Ventas"
]

for tabla in tablas:
    cursor.execute(f"SELECT COUNT(*) FROM {tabla}")
    cantidad = cursor.fetchone()[0]

    print(f"{tabla}: {cantidad} registros")


# Revisar las ventas cargadas
print("\n===== VENTAS REGISTRADAS =====")

cursor.execute("""
    SELECT
        id_pedido_origen,
        cantidad,
        importe_total
    FROM Hecho_Ventas
""")

for venta in cursor.fetchall():
    print(dict(venta))


# Revisar los Data Marts
vistas = ["DM_Clientes", "DM_Productos", "DM_Ventas"]

print("\n===== DATA MART =====")

for vista in vistas:
    cursor.execute(f"SELECT COUNT(*) FROM {vista}")
    cantidad = cursor.fetchone()[0]

    print(f"{vista}: {cantidad} registros")


# Revisar integridad referencial
print("\n===== INTEGRIDAD REFERENCIAL =====")

cursor.execute("PRAGMA foreign_key_check")
errores = cursor.fetchall()

if errores:
    print("Se encontraron errores:", errores)
else:
    print("No hay errores de integridad referencial")


# Revisar ingresos totales
cursor.execute("""
    SELECT ROUND(SUM(importe_total), 2)
    FROM Hecho_Ventas
""")

total = cursor.fetchone()[0]

print("\nIngresos totales:", total)

conexion.close()
