
from extraccion import (
    extraer_clientes,
    extraer_productos,
    extraer_ventas
)

clientes = extraer_clientes()
productos = extraer_productos()
ventas = extraer_ventas()

print("EXTRACCION DE DATOS")

print("\nClientes:", len(clientes))
for cliente in clientes:
    print(dict(cliente))

print("\nProductos:", len(productos))
for producto in productos:
    print(dict(producto))

print("\nVentas:", len(ventas))
for venta in ventas:
    print(dict(venta))

print("\n===== VALIDACION DE FECHAS =====")

for venta in ventas:
    print(repr(venta["fecha_pedido"]))
