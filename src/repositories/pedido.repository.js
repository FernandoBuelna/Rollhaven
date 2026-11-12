
import db from "../config/database.js";

export function obtenerTodos(idUsuario) {
    return db.prepare(`
        SELECT
            p.id_pedido,
            p.fecha_pedido,
            p.estado,
            p.subtotal,
            p.costo_envio,
            p.total,
            COUNT(dp.id_producto) AS tipos_productos,
            COALESCE(SUM(dp.cantidad), 0) AS cantidad_productos
        FROM pedido p
        LEFT JOIN detalle_pedido dp
            ON dp.id_pedido = p.id_pedido
        WHERE p.id_usuario = ?
        GROUP BY p.id_pedido
        ORDER BY p.fecha_pedido DESC, p.id_pedido DESC
    `).all(idUsuario);
}

export function obtenerPorId(idPedido, idUsuario) {
    const pedido = db.prepare(`
        SELECT *
        FROM pedido
        WHERE id_pedido = ?
          AND id_usuario = ?
    `).get(idPedido, idUsuario);

    if (!pedido) return null;

    const direccion = db.prepare(`
        SELECT
            nombre_receptor,
            telefono,
            calle,
            numero,
            colonia,
            ciudad,
            estado,
            codigo_postal,
            referencias
        FROM direccion_pedido
        WHERE id_pedido = ?
    `).get(idPedido);

    const productos = db.prepare(`
        SELECT
            dp.id_producto,
            p.nombre,
            dp.cantidad,
            dp.precio_unitario,
            dp.cantidad * dp.precio_unitario AS subtotal
        FROM detalle_pedido dp
        INNER JOIN producto p
            ON p.id_producto = dp.id_producto
        WHERE dp.id_pedido = ?
        ORDER BY p.nombre ASC
    `).all(idPedido);

    return {
        ...pedido,
        direccion,
        productos
    };
}

export function crearDesdeCarrito(idUsuario, idDireccion) {
    const transaccion = db.transaction(() => {

        // 1. Obtener el carrito del usuario.
        const carrito = db.prepare(`
            SELECT id_carrito
            FROM carrito
            WHERE id_usuario = ?
        `).get(idUsuario);

        if (!carrito) {
            const error = new Error(
                "No tienes un carrito registrado."
            );
            error.status = 404;
            throw error;
        }

        // 2. Obtener los productos y sus precios actuales.
        const productos = db.prepare(`
            SELECT
                p.id_producto,
                p.nombre,
                p.precio,
                p.stock,
                p.disponibilidad,
                dc.cantidad
            FROM detalle_carrito dc
            INNER JOIN producto p
                ON p.id_producto = dc.id_producto
            WHERE dc.id_carrito = ?
        `).all(carrito.id_carrito);

        if (productos.length === 0) {
            const error = new Error(
                "No puedes generar un pedido con el carrito vacío."
            );
            error.status = 400;
            throw error;
        }

        // 3. Comprobar que la dirección pertenece al usuario.
        const direccion = db.prepare(`
            SELECT *
            FROM direccion
            WHERE id_direccion = ?
              AND id_usuario = ?
        `).get(idDireccion, idUsuario);

        if (!direccion) {
            const error = new Error(
                "La dirección no existe o no te pertenece."
            );
            error.status = 404;
            throw error;
        }

        // 4. Validar disponibilidad y stock.
        for (const producto of productos) {
            if (producto.disponibilidad !== "ACTIVO") {
                const error = new Error(
                    `El producto "${producto.nombre}" ya no está disponible.`
                );
                error.status = 409;
                throw error;
            }

            if (producto.cantidad > producto.stock) {
                const error = new Error(
                    `Stock insuficiente para "${producto.nombre}". Disponible: ${producto.stock}.`
                );
                error.status = 409;
                throw error;
            }
        }

        // 5. Calcular importes.
        const subtotal = productos.reduce(
            (total, producto) =>
                total + producto.precio * producto.cantidad,
            0
        );

        const costoEnvio = 0;
        const total = subtotal + costoEnvio;

        // 6. Crear el pedido.
        const resultadoPedido = db.prepare(`
            INSERT INTO pedido (
                id_usuario,
                subtotal,
                costo_envio,
                total
            )
            VALUES (?, ?, ?, ?)
        `).run(
            idUsuario,
            subtotal,
            costoEnvio,
            total
        );

        const idPedido = Number(resultadoPedido.lastInsertRowid);

        // 7. Preparar inserción de detalles.
        const insertarDetalle = db.prepare(`
            INSERT INTO detalle_pedido (
                id_pedido,
                id_producto,
                cantidad,
                precio_unitario
            )
            VALUES (?, ?, ?, ?)
        `);

        // 8. Preparar descuento de inventario.
        const descontarStock = db.prepare(`
            UPDATE producto
            SET stock = stock - ?
            WHERE id_producto = ?
              AND stock >= ?
              AND disponibilidad = 'ACTIVO'
        `);

        for (const producto of productos) {
            insertarDetalle.run(
                idPedido,
                producto.id_producto,
                producto.cantidad,
                producto.precio
            );

            const resultadoStock = descontarStock.run(
                producto.cantidad,
                producto.id_producto,
                producto.cantidad
            );

            if (resultadoStock.changes === 0) {
                const error = new Error(
                    `No fue posible reservar el stock de "${producto.nombre}".`
                );
                error.status = 409;
                throw error;
            }
        }

        // 9. Guardar copia de la dirección de envío.
        db.prepare(`
            INSERT INTO direccion_pedido (
                id_pedido,
                nombre_receptor,
                telefono,
                calle,
                numero,
                colonia,
                ciudad,
                estado,
                codigo_postal,
                referencias
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            idPedido,
            direccion.nombre_receptor,
            direccion.telefono,
            direccion.calle,
            direccion.numero,
            direccion.colonia,
            direccion.ciudad,
            direccion.estado,
            direccion.codigo_postal,
            direccion.referencias
        );

        // 10. Vaciar los productos del carrito.
        db.prepare(`
            DELETE FROM detalle_carrito
            WHERE id_carrito = ?
        `).run(carrito.id_carrito);

        // 11. Devolver el pedido completo.
        return obtenerPorId(idPedido, idUsuario);
    });

    return transaccion();
}
