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

const seedPath = path.resolve(
    __dirname,
    "../../database/seed.sql"
);

// Tabla pago con el método PAYPAL; se usa para migrar bases ya existentes.
const TABLA_PAGO_NUEVA = `
    CREATE TABLE pago_nueva (
        id_pago INTEGER PRIMARY KEY AUTOINCREMENT,
        id_pedido INTEGER NOT NULL,
        metodo TEXT NOT NULL
            CHECK (metodo IN (
                'TARJETA',
                'TRANSFERENCIA',
                'EFECTIVO',
                'SIMULADO',
                'PAYPAL'
            )),
        monto REAL NOT NULL CHECK (monto >= 0),
        estado TEXT NOT NULL DEFAULT 'PENDIENTE'
            CHECK (estado IN (
                'PENDIENTE',
                'APROBADO',
                'RECHAZADO',
                'REEMBOLSADO'
            )),
        fecha_pago TEXT,
        referencia TEXT,

        FOREIGN KEY (id_pedido)
            REFERENCES pedido(id_pedido)
            ON UPDATE CASCADE
            ON DELETE RESTRICT
    )
`;

function cargarSemillas() {
    if (!fs.existsSync(seedPath)) {
        return;
    }

    const { total } = db.prepare(`
        SELECT COUNT(*) AS total FROM categoria
    `).get();

    if (total > 0) {
        return;
    }

    const seed = fs.readFileSync(seedPath, "utf8");

    db.transaction(() => {
        db.exec(seed);
    })();

    console.log("Datos iniciales cargados en la base de datos vacía.");
}

// SQLite no permite modificar un CHECK, así que la tabla se reconstruye
// conservando todos sus registros. Solo se ejecuta una vez por base.
function migrarPagoPaypal() {
    const tabla = db.prepare(`
        SELECT sql FROM sqlite_master
        WHERE type = 'table' AND name = 'pago'
    `).get();

    if (!tabla || tabla.sql.includes("'PAYPAL'")) {
        return;
    }

    db.pragma("foreign_keys = OFF");

    try {
        db.transaction(() => {
            db.exec(TABLA_PAGO_NUEVA);
            db.exec("INSERT INTO pago_nueva SELECT * FROM pago");
            db.exec("DROP TABLE pago");
            db.exec("ALTER TABLE pago_nueva RENAME TO pago");
            db.exec("CREATE INDEX IF NOT EXISTS idx_pago_pedido ON pago(id_pedido)");

            // Los pagos simulados se guardaron en hora local; se pasan a UTC como el resto.
            db.exec(`
                UPDATE pago
                SET fecha_pago = datetime(fecha_pago, '+7 hours')
                WHERE referencia LIKE 'SIM-%'
            `);

            if (db.pragma("foreign_key_check").length > 0) {
                throw new Error("La migración de pagos rompió alguna llave foránea.");
            }
        })();
    } finally {
        db.pragma("foreign_keys = ON");
    }

    console.log("Migración aplicada: la tabla pago ahora acepta PAYPAL.");
}

export function initDatabase() {
    try {
        const schema = fs.readFileSync(schemaPath, "utf8");

        db.exec(schema);

        console.log("Esquema de Rollhaven ejecutado correctamente.");

        migrarPagoPaypal();
        cargarSemillas();
    } catch (error) {
        console.error("Error al inicializar la base de datos:", error);
        throw error;
    }
}