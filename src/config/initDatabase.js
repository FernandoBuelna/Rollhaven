
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import db from "./database.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const schemaPath = path.resolve(
    __dirname,
    "../../database/schema.sql"
);

export function initDatabase() {
    try {
        const schema = fs.readFileSync(schemaPath, "utf8");

        db.exec(schema);

        console.log("Esquema de Rollhaven ejecutado correctamente.");
    } catch (error) {
        console.error("Error al inicializar la base de datos:", error);
        throw error;
    }
}
