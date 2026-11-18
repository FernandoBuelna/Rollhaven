
import sqlite3
from pathlib import Path

# Rutas de las bases de datos
CARPETA = Path(__file__).resolve().parents[1]

RUTA_OLTP = CARPETA.parent / "rollhaven.db"
RUTA_OLAP = CARPETA / "rollhaven_dw.db"


# Conectar a la base operacional
def conectar_oltp():
    if not RUTA_OLTP.exists():
        raise FileNotFoundError("No se encontró la base OLTP")

    conexion = sqlite3.connect(RUTA_OLTP)
    conexion.row_factory = sqlite3.Row
    return conexion


# Conectar al Data Warehouse
def conectar_olap():
    if not RUTA_OLAP.exists():
        raise FileNotFoundError("No se encontró la base OLAP")

    conexion = sqlite3.connect(RUTA_OLAP)
    conexion.row_factory = sqlite3.Row

    # Activar llaves foráneas
    conexion.execute("PRAGMA foreign_keys = ON")

    return conexion