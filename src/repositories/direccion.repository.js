import db from "../config/database.js";

export function obtenerTodos(idUsuario) {
    return db.prepare(`
        SELECT *
        FROM direccion
        WHERE id_usuario = ?
        ORDER BY es_principal DESC, id_direccion DESC
    `).all(idUsuario);
}

export function obtenerPorId(id, idUsuario) {
    return db.prepare(`
        SELECT *
        FROM direccion
        WHERE id_direccion = ?
          AND id_usuario = ?
    `).get(id, idUsuario);
}

export function crear(idUsuario, datos) {
    // La direccion principal se asigna dentro de la misma transaccion.
    const transaccion = db.transaction(() => {
        const cantidad = db.prepare(`
            SELECT COUNT(*) AS total
            FROM direccion
            WHERE id_usuario = ?
        `).get(idUsuario).total;

        // La primera direccion del usuario se establece como principal.
        const esPrincipal = datos.es_principal || cantidad === 0 ? 1 : 0;

        if (esPrincipal) {
            db.prepare(`
                UPDATE direccion
                SET es_principal = 0
                WHERE id_usuario = ?
            `).run(idUsuario);
        }

        const resultado = db.prepare(`
            INSERT INTO direccion (
                id_usuario,
                nombre_receptor,
                telefono,
                calle,
                numero,
                colonia,
                ciudad,
                estado,
                codigo_postal,
                referencias,
                es_principal
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            idUsuario,
            datos.nombre_receptor,
            datos.telefono,
            datos.calle,
            datos.numero,
            datos.colonia,
            datos.ciudad,
            datos.estado,
            datos.codigo_postal,
            datos.referencias,
            esPrincipal
        );

        return obtenerPorId(
            Number(resultado.lastInsertRowid),
            idUsuario
        );
    });

    return transaccion();
}

export function actualizar(id, idUsuario, datos) {
    const transaccion = db.transaction(() => {
        const actual = obtenerPorId(id, idUsuario);

        if (!actual) return null;

        // Si no se indica un nuevo estado, se conserva el actual.
        const esPrincipal = datos.es_principal === undefined
            ? actual.es_principal
            : datos.es_principal ? 1 : 0;

        if (esPrincipal) {
            // Solo puede existir una direccion principal por usuario.
            db.prepare(`
                UPDATE direccion
                SET es_principal = 0
                WHERE id_usuario = ?
            `).run(idUsuario);
        }

        db.prepare(`
            UPDATE direccion
            SET
                nombre_receptor = ?,
                telefono = ?,
                calle = ?,
                numero = ?,
                colonia = ?,
                ciudad = ?,
                estado = ?,
                codigo_postal = ?,
                referencias = ?,
                es_principal = ?
            WHERE id_direccion = ?
              AND id_usuario = ?
        `).run(
            datos.nombre_receptor,
            datos.telefono,
            datos.calle,
            datos.numero,
            datos.colonia,
            datos.ciudad,
            datos.estado,
            datos.codigo_postal,
            datos.referencias,
            esPrincipal,
            id,
            idUsuario
        );

        return obtenerPorId(id, idUsuario);
    });

    return transaccion();
}

export function marcarPrincipal(id, idUsuario) {
    const transaccion = db.transaction(() => {
        const direccion = obtenerPorId(id, idUsuario);

        if (!direccion) return null;

        // Se desmarca la direccion anterior antes de asignar la nueva.
        db.prepare(`
            UPDATE direccion
            SET es_principal = 0
            WHERE id_usuario = ?
        `).run(idUsuario);

        db.prepare(`
            UPDATE direccion
            SET es_principal = 1
            WHERE id_direccion = ?
              AND id_usuario = ?
        `).run(id, idUsuario);

        return obtenerPorId(id, idUsuario);
    });

    return transaccion();
}

export function eliminar(id, idUsuario) {
    const resultado = db.prepare(`
        DELETE FROM direccion
        WHERE id_direccion = ?
          AND id_usuario = ?
    `).run(id, idUsuario);

    return resultado.changes > 0;
}