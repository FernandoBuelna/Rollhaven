import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Raíz del proyecto: dos carpetas arriba de src/config.
const raizProyecto = path.resolve(__dirname, "../..");

dotenv.config({ path: path.join(raizProyecto, ".env") });

if (!process.env.DB_PATH) {
    throw new Error("DB_PATH no está configurado en el archivo .env.");
}

const rutaDb = path.resolve(raizProyecto, process.env.DB_PATH);
const carpetaDb = path.dirname(rutaDb);

if (!fs.existsSync(carpetaDb)) {
    throw new Error(`No existe la carpeta de la base de datos: ${carpetaDb}`);
}

if (!fs.existsSync(rutaDb)) {
    console.warn(`AVISO: no se encontró ${rutaDb}. Se creará una base de datos nueva.`);
}

const db = new Database(rutaDb);

// Activar claves foráneas.
db.pragma("foreign_keys = ON");

// Modo WAL para mejorar lecturas y escrituras simultáneas.
db.pragma("journal_mode = WAL");

console.log(`Conexión con SQLite establecida: ${rutaDb}`);

export default db;