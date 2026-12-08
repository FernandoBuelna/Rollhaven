import csv
import json
import sys
import time
from datetime import datetime

from conexion import CARPETA, conectar_olap
from extraccion import extraer_todo
from transformacion import (
    transformar_clientes,
    transformar_productos,
    transformar_tiempos,
    transformar_ventas
)
from carga import cargar_datos


CARPETA_CSV = CARPETA / "exportacion"
DATA_MARTS = ["DM_Ventas", "DM_Productos", "DM_Clientes"]


# Exportar los Data Marts a CSV para Power BI
def exportar_data_marts():
    CARPETA_CSV.mkdir(exist_ok=True)
    conexion = conectar_olap()

    try:
        for vista in DATA_MARTS:
            cursor = conexion.execute(f"SELECT * FROM {vista}")
            columnas = [columna[0] for columna in cursor.description]

            # utf-8-sig para que Excel y Power BI lean bien los acentos.
            with open(CARPETA_CSV / f"{vista}.csv", "w", newline="", encoding="utf-8-sig") as archivo:
                escritor = csv.writer(archivo)
                escritor.writerow(columnas)
                escritor.writerows(cursor.fetchall())
    finally:
        conexion.close()


def main():
    inicio = time.time()

    resumen = {
        "estado": "ERROR",
        "fecha": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "extraccion": None,
        "transformacion": None,
        "carga": None,
        "duracion_segundos": None,
        "error": None
    }

    try:
        print("========== PROCESO ETL ROLLHAVEN ==========")

        print("\nETAPA 1: EXTRACCION")
        datos = extraer_todo()
        resumen["extraccion"] = {
            "clientes": len(datos["clientes"]),
            "productos": len(datos["productos"]),
            "lineas_venta": len(datos["ventas"])
        }
        print(resumen["extraccion"])

        print("\nETAPA 2: TRANSFORMACION")
        clientes = transformar_clientes(datos["clientes"])
        productos = transformar_productos(datos["productos"])
        tiempos = transformar_tiempos(datos["ventas"])
        ventas = transformar_ventas(datos["ventas"])
        resumen["transformacion"] = {
            "clientes": len(clientes),
            "productos": len(productos),
            "fechas": len(tiempos),
            "ventas": len(ventas)
        }
        print(resumen["transformacion"])

        print("\nETAPA 3: CARGA")
        resumen["carga"] = cargar_datos(clientes, productos, tiempos, ventas)
        print(resumen["carga"])

        print("\nExportando Data Marts a CSV")
        exportar_data_marts()

        resumen["estado"] = "EXITO"
        print("\n========== FIN DEL PROCESO ETL ==========")

    except Exception as error:
        resumen["error"] = str(error)
        print("\nERROR:", error, file=sys.stderr)

    resumen["duracion_segundos"] = round(time.time() - inicio, 2)

    # Última línea: resumen en JSON para que Node lo pueda leer.
    print("RESUMEN_ETL " + json.dumps(resumen, ensure_ascii=False))

    return 0 if resumen["estado"] == "EXITO" else 1


if __name__ == "__main__":
    sys.exit(main())