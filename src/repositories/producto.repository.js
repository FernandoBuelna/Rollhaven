import db from "../config/database.js";

function obtenerImagenes(idProducto) {
    return db.prepare(`
        SELECT id_imagen, url_imagen, es_principal, orden
        FROM producto_imagen
        WHERE id_producto = ?
        ORDER BY orden ASC, id_imagen ASC
    `).all(idProducto);
}

export function obtenerTodos() {
    const productos = db.prepare(`
        SELECT
            p.*,
            c.nombre AS nombre_categoria
        FROM producto p
        INNER JOIN categoria c
            ON p.id_categoria = c.id_categoria
        ORDER BY p.nombre ASC
    `).all();

    // Se agregan las imagenes correspondientes a cada producto.
    return productos.map(producto => ({
        ...producto,
        imagenes: obtenerImagenes(producto.id_producto)
    }));
}

export function obtenerPorId(id) {
    const producto = db.prepare(`
        SELECT
            p.*,
            c.nombre AS nombre_categoria
        FROM producto p
        INNER JOIN categoria c
            ON p.id_categoria = c.id_categoria
        WHERE p.id_producto = ?
    `).get(id);

    if (!producto) return null;

    return {
        ...producto,
        imagenes: obtenerImagenes(id)
    };
}

export function crear(datos) {
    // El producto y sus imagenes se registran en una sola transaccion.
    const transaccion = db.transaction(() => {
        const resultado = db.prepare(`
            INSERT INTO producto (
                nombre,
                descripcion,
                precio,
                stock,
                edad_minima,
                jugadores_min,
                jugadores_max,
                duracion_minutos,
                id_categoria,
                disponibilidad
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            datos.nombre,
            datos.descripcion,
            datos.precio,
            datos.stock,
            datos.edad_minima,
            datos.jugadores_min,
            datos.jugadores_max,
            datos.duracion_minutos,
            datos.id_categoria,
            datos.disponibilidad
        );

        const id = Number(resultado.lastInsertRowid);

        const insertarImagen = db.prepare(`
            INSERT INTO producto_imagen (
                id_producto,
                url_imagen,
                es_principal,
                orden
            )
            VALUES (?, ?, ?, ?)
        `);

        for (const imagen of datos.imagenes) {
            insertarImagen.run(
                id,
                imagen.url_imagen,
                imagen.es_principal,
                imagen.orden
            );
        }

        return obtenerPorId(id);
    });

    return transaccion();
}

export function actualizar(id, datos) {
    const transaccion = db.transaction(() => {
        const resultado = db.prepare(`
            UPDATE producto
            SET
                nombre = ?,
                descripcion = ?,
                precio = ?,
                stock = ?,
                edad_minima = ?,
                jugadores_min = ?,
                jugadores_max = ?,
                duracion_minutos = ?,
                id_categoria = ?,
                disponibilidad = ?
            WHERE id_producto = ?
        `).run(
            datos.nombre,
            datos.descripcion,
            datos.precio,
            datos.stock,
            datos.edad_minima,
            datos.jugadores_min,
            datos.jugadores_max,
            datos.duracion_minutos,
            datos.id_categoria,
            datos.disponibilidad,
            id
        );

        if (resultado.changes === 0) return null;

        // Solo reemplazamos las imágenes si fueron enviadas.
        if (datos.imagenes !== undefined) {
            db.prepare(`
                DELETE FROM producto_imagen
                WHERE id_producto = ?
            `).run(id);

            const insertarImagen = db.prepare(`
                INSERT INTO producto_imagen (
                    id_producto,
                    url_imagen,
                    es_principal,
                    orden
                )
                VALUES (?, ?, ?, ?)
            `);

            for (const imagen of datos.imagenes) {
                insertarImagen.run(
                    id,
                    imagen.url_imagen,
                    imagen.es_principal,
                    imagen.orden
                );
            }
        }

        return obtenerPorId(id);
    });

    return transaccion();
}

export function eliminar(id) {
    const resultado = db.prepare(`
        DELETE FROM producto
        WHERE id_producto = ?
    `).run(id);

    return resultado.changes > 0;
}