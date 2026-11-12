
import Database from "better-sqlite3";
import dotenv from "dotenv";

dotenv.config();

const db = new Database(process.env.DB_PATH);

// Activar claves foráneas
db.pragma("foreign_keys = ON");

// Comprobar integridad de la conexión
db.pragma("journal_mode = WAL");

console.log("Conexión con SQLite establecida.");

export default db;
