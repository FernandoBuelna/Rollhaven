
from conexion import conectar_oltp, conectar_olap

# Probar conexión OLTP
try:
    conexion = conectar_oltp()
    print("Conexión OLTP exitosa")

    conexion.close()

except Exception as error:
    print("Error en OLTP:", error)


# Probar conexión OLAP
try:
    conexion = conectar_olap()
    print("Conexión OLAP exitosa")

    conexion.close()

except Exception as error:
    print("Error en OLAP:", error)
