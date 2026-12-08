import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const raizProyecto = path.resolve(__dirname, "../..");
const SCRIPT_ETL = path.join(raizProyecto, "database", "almacen", "etl", "ejecutar_etl.py");
const RUTA_HISTORIAL = path.join(raizProyecto, "database", "almacen", "historial_etl.json");
const RUTA_REPORTE = path.join(raizProyecto, "assets", "olap", "reporte_olap.pdf");

// Power BI Desktop deja aquí el PDF al usar Archivo > Exportar > Exportar a PDF.
const CARPETA_EXPORTACIONES_POWERBI = path.join(os.tmpdir(), "Power BI Desktop");
const NOMBRE_PDF_POWERBI = "Rollhaven_OLAP.pdf";

// En Windows normalmente es "python"; se puede cambiar con PYTHON_CMD en .env.
const PYTHON = process.env.PYTHON_CMD || "python";
const TIEMPO_MAXIMO_MS = 2 * 60 * 1000;
const MAXIMO_HISTORIAL = 50;

// Solo se permite una ejecución a la vez.
let ejecucionActual = null;

function errorApi(mensaje, status = 400) {
    return Object.assign(new Error(mensaje), { status });
}

function leerHistorial() {
    try {
        return JSON.parse(fs.readFileSync(RUTA_HISTORIAL, "utf8"));
    } catch {
        return [];
    }
}

function guardarEnHistorial(registro) {
    const historial = leerHistorial();

    historial.unshift(registro);

    fs.writeFileSync(
        RUTA_HISTORIAL,
        JSON.stringify(historial.slice(0, MAXIMO_HISTORIAL), null, 2)
    );
}

// Ejecuta el script de Python sin shell y con una ruta fija,
// así desde el navegador no se puede mandar ningún comando.
function correrPython() {
    return new Promise((resolve, reject) => {
        const proceso = spawn(PYTHON, [SCRIPT_ETL], {
            cwd: raizProyecto,
            env: { ...process.env, PYTHONIOENCODING: "utf-8" },
            windowsHide: true
        });

        let salida = "";
        let errores = "";
        let excedioTiempo = false;

        const temporizador = setTimeout(() => {
            excedioTiempo = true;
            proceso.kill();
        }, TIEMPO_MAXIMO_MS);

        proceso.stdout.setEncoding("utf8");
        proceso.stderr.setEncoding("utf8");
        proceso.stdout.on("data", texto => { salida += texto; });
        proceso.stderr.on("data", texto => { errores += texto; });

        proceso.on("error", error => {
            clearTimeout(temporizador);
            reject(error);
        });

        proceso.on("close", codigo => {
            clearTimeout(temporizador);
            resolve({ codigo, salida, errores, excedioTiempo });
        });
    });
}

// Busca la línea RESUMEN_ETL que imprime ejecutar_etl.py.
function extraerResumen(salida) {
    const linea = salida
        .split(/\r?\n/)
        .reverse()
        .find(texto => texto.startsWith("RESUMEN_ETL "));

    if (!linea) return null;

    try {
        return JSON.parse(linea.slice("RESUMEN_ETL ".length));
    } catch {
        return null;
    }
}

export async function ejecutarEtl(usuario) {
    if (ejecucionActual) {
        throw errorApi("Ya hay una ejecución del ETL en curso.", 409);
    }

    ejecucionActual = {
        inicio: new Date().toISOString(),
        ejecutado_por: usuario.correo
    };

    try {
        let registro;

        try {
            const resultado = await correrPython();
            const resumen = extraerResumen(resultado.salida);

            if (resultado.excedioTiempo) {
                registro = { estado: "ERROR", error: "El ETL tardó demasiado y se detuvo." };
            } else if (resumen) {
                registro = resumen;
            } else {
                registro = {
                    estado: "ERROR",
                    error: resultado.errores.trim() || "El ETL no devolvió un resumen."
                };
            }

            if (resultado.codigo !== 0) {
                registro.estado = "ERROR";
            }
        } catch (error) {
            registro = {
                estado: "ERROR",
                error: error.code === "ENOENT"
                    ? `No se encontró Python (${PYTHON}).`
                    : error.message
            };
        }

        registro.inicio = ejecucionActual.inicio;
        registro.ejecutado_por = ejecucionActual.ejecutado_por;

        guardarEnHistorial(registro);

        return registro;
    } finally {
        ejecucionActual = null;
    }
}

function obtenerInfoReporte() {
    if (!fs.existsSync(RUTA_REPORTE)) {
        return { existe: false, actualizado: null };
    }

    return {
        existe: true,
        actualizado: fs.statSync(RUTA_REPORTE).mtime.toISOString()
    };
}

export function obtenerEstado() {
    return {
        en_curso: ejecucionActual !== null,
        ejecucion_actual: ejecucionActual,
        ultima_ejecucion: leerHistorial()[0] || null,
        reporte_powerbi: obtenerInfoReporte()
    };
}

export function obtenerHistorial() {
    return leerHistorial();
}

// Copia al proyecto el PDF más reciente exportado desde Power BI Desktop.
export function importarReportePowerBI() {
    const mensajeSinExportacion =
        "No se encontró ninguna exportación. En Power BI Desktop abre Rollhaven_OLAP y usa Archivo > Exportar > Exportar a PDF.";

    if (!fs.existsSync(CARPETA_EXPORTACIONES_POWERBI)) {
        throw errorApi(mensajeSinExportacion, 404);
    }

    const exportaciones = fs
        .readdirSync(CARPETA_EXPORTACIONES_POWERBI, { withFileTypes: true, recursive: true })
        .filter(archivo => archivo.isFile() && archivo.name === NOMBRE_PDF_POWERBI)
        .map(archivo => {
            const ruta = path.join(archivo.parentPath, archivo.name);
            return { ruta, fecha: fs.statSync(ruta).mtime };
        })
        .sort((a, b) => b.fecha - a.fecha);

    if (exportaciones.length === 0) {
        throw errorApi(mensajeSinExportacion, 404);
    }

    fs.mkdirSync(path.dirname(RUTA_REPORTE), { recursive: true });
    fs.copyFileSync(exportaciones[0].ruta, RUTA_REPORTE);

    return {
        mensaje: "Reporte de Power BI actualizado.",
        reporte_powerbi: obtenerInfoReporte()
    };
}