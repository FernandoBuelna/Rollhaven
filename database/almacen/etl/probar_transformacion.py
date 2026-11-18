
from extraccion import (
    extraer_clientes,
    extraer_productos,
    extraer_ventas
)

from transformacion import (
    transformar_clientes,
    transformar_productos,
    transformar_tiempos,
    transformar_ventas
)


clientes = transformar_clientes(extraer_clientes())
productos = transformar_productos(extraer_productos())
ventas_originales = extraer_ventas()

tiempos = transformar_tiempos(ventas_originales)
ventas = transformar_ventas(ventas_originales)


print("===== TRANSFORMACION =====")

print("\nClientes:", len(clientes))
print("\nProductos:", len(productos))
print("\nFechas:", len(tiempos))
print("\nVentas:", len(ventas))

print("\n===== DIMENSION TIEMPO =====")
for tiempo in tiempos:
    print(tiempo)

print("\n===== HECHO VENTAS =====")
for venta in ventas:
    print(venta)
