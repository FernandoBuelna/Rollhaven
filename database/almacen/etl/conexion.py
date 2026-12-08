import os
import sqlite3
from pathlib import Path

# Carpetas del proyecto
CARPETA = Path(__file__).resolve().parents[1]
RAIZ_PROYECTO = Path(__file__).resolve().parents[3]


# Leer una variable del archivo .env del proyecto
def leer_env(nombre):
    # Si Node ya la mandó como variable de entorno, se usa esa.
    if os.environ.get(nombre):
        return os.environ[nombre]

    ruta_env = RAIZ_PROYECTO / ".env"

    if not ruta_env.exists():
        return None

    for linea in ruta_env.read_text(encoding="utf-8").splitlines():
        linea = linea.strip()

        if not linea or linea.startswith("#") or "=" not in linea:
            continue

        clave, valor = linea.split("=", 1)

        if clave.strip() == nombre:
            return valor.strip().strip('"').strip("'")

    return None


# Rutas de las bases de datos
def obtener_ruta(nombre, ruta_por_defecto):
    valor = leer_env(nombre)
    ruta = Path(valor) if valor else ruta_por_defecto

    if not ruta.is_absolute():
        ruta = RAIZ_PROYECTO / ruta

    return ruta.resolve()


RUTA_OLTP = obtener_ruta("DB_PATH", Path("database/rollhaven.db"))
RUTA_OLAP = obtener_ruta("DW_PATH", Path("database/almacen/rollhaven_dw.db"))


# Conectar a la base operacional en modo solo lectura
def conectar_oltp():
    if not RUTA_OLTP.exists():
        raise FileNotFoundError(f"No se encontró la base OLTP: {RUTA_OLTP}")

    conexion = sqlite3.connect(f"{RUTA_OLTP.as_uri()}?mode=ro", uri=True)
    conexion.row_factory = sqlite3.Row
    return conexion


# Conectar al Data Warehouse
def conectar_olap():
    if not RUTA_OLAP.exists():
        raise FileNotFoundError(f"No se encontró la base OLAP: {RUTA_OLAP}")

    conexion = sqlite3.connect(RUTA_OLAP)
    conexion.row_factory = sqlite3.Row

    # Activar llaves foráneas
    conexion.execute("PRAGMA foreign_keys = ON")

    return conexion