import db from "../config/database.js";

function errorApi(mensaje, status = 400) {
    const error = new Error(mensaje);
    error.status = status;
    throw error;
}

export function obtenerOCrear(idUsuario) {
    // Si el usuario no tiene carrito, se crea uno automaticamente.
    db.prepare(`
        INSERT OR IGNORE INTO carrito (id_usuario)
        VALUES (?)
    `).run(idUsuario);

    return db.prepare(`
        SELECT *
        FROM carrito
        WHERE id_usuario = ?
    `).get(idUsuario);
}

export function obtenerContenido(idUsuario) {
    const carrito = obtenerOCrear(idUsuario);

    const productos = db.prepare(`
        SELECT
            p.id_producto,
            p.nombre,
            p.descripcion,
            p.precio,
            p.stock,
            p.disponibilidad,
            c.nombre AS categoria,
            (
                SELECT pi.url_imagen
                FROM producto_imagen pi
                WHERE pi.id_producto = p.id_producto
                ORDER BY pi.es_principal DESC, pi.orden ASC
                LIMIT 1
            ) AS imagen_principal,
            dc.cantidad,
            p.precio * dc.cantidad AS subtotal
        FROM detalle_carrito dc
        INNER JOIN producto p
            ON p.id_producto = dc.id_producto
        INNER JOIN categoria c
            ON c.id_categoria = p.id_categoria
        WHERE dc.id_carrito = ?
        ORDER BY p.nombre ASC
    `).all(carrito.id_carrito);

    // Se calculan las unidades y el importe total del carrito.
    const cantidadProductos = productos.reduce(
        (total, producto) => total + producto.cantidad,
        0
    );

    const total = productos.reduce(
        (suma, producto) => suma + producto.subtotal,
        0
    );

    return {
        id_carrito: carrito.id_carrito,
        id_usuario: carrito.id_usuario,
        fecha_creacion: carrito.fecha_creacion,
        productos,
        cantidad_productos: cantidadProductos,
        total
    };
}

export function agregarProducto(idUsuario, idProducto, cantidad) {
    // La transaccion evita guardar cambios incompletos si ocurre un error.
    const transaccion = db.transaction(() => {
        const carrito = obtenerOCrear(idUsuario);

        const producto = db.prepare(`
            SELECT id_producto, nombre, stock, disponibilidad
            FROM producto
            WHERE id_producto = ?
        `).get(idProducto);

        if (!producto) {
            errorApi("El producto no existe.", 404);
        }

        if (producto.disponibilidad !== "ACTIVO") {
            errorApi("El producto no está disponible.", 409);
        }

        if (producto.stock <= 0) {
            errorApi("El producto no tiene existencias.", 409);
        }

        const existente = db.prepare(`
            SELECT cantidad
            FROM detalle_carrito
            WHERE id_carrito = ?
              AND id_producto = ?
        `).get(carrito.id_carrito, idProducto);

        const nuevaCantidad = (existente?.cantidad || 0) + cantidad;

        // Se valida el stock considerando las unidades que ya estaban agregadas.
        if (nuevaCantidad > producto.stock) {
            errorApi(
                `Stock insuficiente. Existencias disponibles: ${producto.stock}.`,
                409
            );
        }

        db.prepare(`
            INSERT INTO detalle_carrito (
                id_carrito,
                id_producto,
                cantidad
            )
            VALUES (?, ?, ?)
            ON CONFLICT (id_carrito, id_producto)
            DO UPDATE SET cantidad = excluded.cantidad
        `).run(
            carrito.id_carrito,
            idProducto,
            nuevaCantidad
        );

        return obtenerContenido(idUsuario);
    });

    return transaccion();
}

export function actualizarCantidad(idUsuario, idProducto, cantidad) {
    const transaccion = db.transaction(() => {
        const carrito = obtenerOCrear(idUsuario);

        const registro = db.prepare(`
            SELECT
                dc.cantidad,
                p.stock,
                p.disponibilidad
            FROM detalle_carrito dc
            INNER JOIN producto p
                ON p.id_producto = dc.id_producto
            WHERE dc.id_carrito = ?
              AND dc.id_producto = ?
        `).get(carrito.id_carrito, idProducto);

        if (!registro) {
            errorApi("El producto no está en tu carrito.", 404);
        }

        if (registro.disponibilidad !== "ACTIVO") {
            errorApi("El producto ya no está disponible.", 409);
        }

        if (cantidad > registro.stock) {
            errorApi(
                `Stock insuficiente. Existencias disponibles: ${registro.stock}.`,
                409
            );
        }

        db.prepare(`
            UPDATE detalle_carrito
            SET cantidad = ?
            WHERE id_carrito = ?
              AND id_producto = ?
        `).run(cantidad, carrito.id_carrito, idProducto);

        return obtenerContenido(idUsuario);
    });

    return transaccion();
}

export function eliminarProducto(idUsuario, idProducto) {
    const carrito = obtenerOCrear(idUsuario);

    const resultado = db.prepare(`
        DELETE FROM detalle_carrito
        WHERE id_carrito = ?
          AND id_producto = ?
    `).run(carrito.id_carrito, idProducto);

    return resultado.changes > 0;
}

export function vaciarCarrito(idUsuario) {
    const carrito = obtenerOCrear(idUsuario);

    db.prepare(`
        DELETE FROM detalle_carrito
        WHERE id_carrito = ?
    `).run(carrito.id_carrito);

    return obtenerContenido(idUsuario);
}