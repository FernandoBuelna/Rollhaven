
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

from carga import cargar_datos


print("========== PROCESO ETL ROLLHAVEN ==========")


# EXTRACCION
print("\nETAPA 1: EXTRACCION")

clientes_originales = extraer_clientes()
productos_originales = extraer_productos()
ventas_originales = extraer_ventas()


# TRANSFORMACION
print("\nETAPA 2: TRANSFORMACION")

clientes = transformar_clientes(clientes_originales)
productos = transformar_productos(productos_originales)
tiempos = transformar_tiempos(ventas_originales)
ventas = transformar_ventas(ventas_originales)


# CARGA
print("\nETAPA 3: CARGA")

cargar_datos(clientes, productos, tiempos, ventas)


print("\n========== FIN DEL PROCESO ETL ==========")
