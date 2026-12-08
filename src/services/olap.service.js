import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const raizProyecto = path.resolve(__dirname, "../..");
const RUTA_DW = path.resolve(
    raizProyecto,
    process.env.DW_PATH || "database/almacen/rollhaven_dw.db"
);

// Dimensiones permitidas: nombre -> expresión SQL sobre DM_Ventas.
// Solo se usan estas expresiones fijas; el navegador nunca manda SQL.
const DIMENSIONES = {
    anio: "CAST(anio AS TEXT)",
    trimestre: "anio || '-T' || trimestre",
    mes: "anio || '-' || printf('%02d', mes)",
    dia: "fecha",
    categoria: "categoria",
    producto: "producto",
    cliente: "cliente",
    ciudad: "COALESCE(NULLIF(ciudad, ''), 'Sin ciudad')"
};

const MEDIDAS = {
    ingresos: "ROUND(SUM(importe_total), 2)",
    unidades: "SUM(cantidad)",
    pedidos: "COUNT(DISTINCT id_pedido)"
};

// Orden de la jerarquía de tiempo para drill-down y roll-up.
const NIVELES_TIEMPO = ["anio", "trimestre", "mes", "dia"];

function errorApi(mensaje, status = 400) {
    return Object.assign(new Error(mensaje), { status });
}

// Se abre en solo lectura en cada consulta, así siempre se ven
// los datos de la última ejecución del ETL.
function abrirDw() {
    if (!fs.existsSync(RUTA_DW)) {
        throw errorApi("El Data Warehouse no existe. Ejecuta el ETL primero.", 404);
    }

    return new Database(RUTA_DW, { readonly: true, fileMustExist: true });
}

function texto(valor) {
    return typeof valor === "string" && valor.trim() ? valor.trim() : null;
}

function validarFecha(valor, nombre) {
    const fecha = texto(valor);

    if (fecha && !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
        throw errorApi(`La fecha ${nombre} no es válida.`);
    }

    return fecha;
}

// Arma el WHERE con parámetros; los valores nunca se concatenan al SQL.
function construirFiltros(consulta) {
    const condiciones = [];
    const parametros = [];

    const desde = validarFecha(consulta.desde, "inicial");
    const hasta = validarFecha(consulta.hasta, "final");
    const categoria = texto(consulta.categoria);
    const producto = texto(consulta.producto);

    if (desde) {
        condiciones.push("fecha >= ?");
        parametros.push(desde);
    }

    if (hasta) {
        condiciones.push("fecha <= ?");
        parametros.push(hasta);
    }

    if (categoria) {
        condiciones.push("categoria = ?");
        parametros.push(categoria);
    }

    if (producto) {
        condiciones.push("producto = ?");
        parametros.push(producto);
    }

    return {
        where: condiciones.length ? `WHERE ${condiciones.join(" AND ")}` : "",
        parametros
    };
}

export function obtenerOpciones() {
    const dw = abrirDw();

    try {
        const rango = dw.prepare(`
            SELECT MIN(fecha) AS desde, MAX(fecha) AS hasta FROM DM_Ventas
        `).get();

        const categorias = dw.prepare(`
            SELECT DISTINCT categoria FROM DM_Ventas ORDER BY categoria
        `).all().map(fila => fila.categoria);

        const productos = dw.prepare(`
            SELECT DISTINCT producto, categoria FROM DM_Ventas ORDER BY producto
        `).all();

        return {
            rango,
            categorias,
            productos,
            dimensiones: Object.keys(DIMENSIONES),
            medidas: Object.keys(MEDIDAS),
            niveles_tiempo: NIVELES_TIEMPO
        };
    } finally {
        dw.close();
    }
}

export function consultar(consulta) {
    const filas = consulta.filas || "mes";
    const columnas = texto(consulta.columnas);
    const medida = consulta.medida || "ingresos";

    if (!Object.hasOwn(DIMENSIONES, filas)) {
        throw errorApi("La dimensión de filas no es válida.");
    }

    if (columnas && !Object.hasOwn(DIMENSIONES, columnas)) {
        throw errorApi("La dimensión de columnas no es válida.");
    }

    if (columnas === filas) {
        throw errorApi("Filas y columnas deben ser dimensiones distintas.");
    }

    if (!Object.hasOwn(MEDIDAS, medida)) {
        throw errorApi("La medida no es válida.");
    }

    const { where, parametros } = construirFiltros(consulta);
    const dw = abrirDw();

    try {
        const totales = dw.prepare(`
            SELECT
                ROUND(COALESCE(SUM(importe_total), 0), 2) AS ingresos,
                COALESCE(SUM(cantidad), 0) AS unidades,
                COUNT(DISTINCT id_pedido) AS pedidos
            FROM DM_Ventas
            ${where}
        `).get(...parametros);

        const expresionColumna = columnas ? DIMENSIONES[columnas] : "'Total'";

        const datos = dw.prepare(`
            SELECT
                ${DIMENSIONES[filas]} AS fila,
                ${expresionColumna} AS columna,
                ${MEDIDAS[medida]} AS valor
            FROM DM_Ventas
            ${where}
            GROUP BY fila, columna
            ORDER BY fila, columna
        `).all(...parametros);

        return {
            filas,
            columnas: columnas || null,
            medida,
            totales,
            datos
        };
    } finally {
        dw.close();
    }
}