import db from "../config/database.js";

export function obtenerTodos() {
    return db.prepare(`
        SELECT
            id_usuario,
            nombre,
            apellido,
            correo,
            telefono,
            rol,
            fecha_registro,
            activo
        FROM usuario
        ORDER BY nombre ASC
    `).all();
}

export function obtenerPorId(id) {
    return db.prepare(`
        SELECT
            id_usuario,
            nombre,
            apellido,
            correo,
            telefono,
            rol,
            fecha_registro,
            activo
        FROM usuario
        WHERE id_usuario = ?
    `).get(id);
}

export function obtenerPorCorreo(correo) {
    return db.prepare(`
        SELECT *
        FROM usuario
        WHERE correo = ?
    `).get(correo);
}

export function crear(datos) {
    const resultado = db.prepare(`
        INSERT INTO usuario (
            nombre,
            apellido,
            correo,
            contrasena_hash,
            telefono,
            rol
        )
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(
        datos.nombre,
        datos.apellido,
        datos.correo,
        datos.contrasena_hash,
        datos.telefono,
        datos.rol
    );

    return obtenerPorId(Number(resultado.lastInsertRowid));
}

export function actualizarPerfil(id, datos) {
    // Actualizo solo los datos personales de una cuenta activa.
    const resultado = db.prepare(`
        UPDATE usuario
        SET
            nombre = ?,
            apellido = ?,
            telefono = ?
        WHERE id_usuario = ?
          AND activo = 1
    `).run(
        datos.nombre,
        datos.apellido,
        datos.telefono,
        id
    );

    return resultado.changes > 0 ? obtenerPorId(id) : null;
}