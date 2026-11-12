
import db from "../config/database.js";

export function obtenerTodas() {
    return db.prepare(`
        SELECT id_categoria, nombre, descripcion, activo
        FROM categoria
        ORDER BY nombre ASC
    `).all();
}

export function obtenerPorId(id) {
    return db.prepare(`
        SELECT id_categoria, nombre, descripcion, activo
        FROM categoria
        WHERE id_categoria = ?
    `).get(id);
}

export function crear(datos) {
    const resultado = db.prepare(`
        INSERT INTO categoria (nombre, descripcion)
        VALUES (?, ?)
    `).run(datos.nombre, datos.descripcion);

    return obtenerPorId(resultado.lastInsertRowid);
}

export function actualizar(id, datos) {
    const resultado = db.prepare(`
        UPDATE categoria
        SET nombre = ?, descripcion = ?, activo = ?
        WHERE id_categoria = ?
    `).run(datos.nombre, datos.descripcion, datos.activo, id);

    return resultado.changes > 0 ? obtenerPorId(id) : null;
}

export function eliminar(id) {
    const resultado = db.prepare(`
        DELETE FROM categoria
        WHERE id_categoria = ?
    `).run(id);

    return resultado.changes > 0;
}
