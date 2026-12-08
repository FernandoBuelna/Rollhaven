import db from "../config/database.js";

export function obtenerTodos(idUsuario) {
    return db.prepare(`
        SELECT
            pa.id_pago,
            pa.id_pedido,
            pa.metodo,
            pa.monto,
            pa.estado,
            pa.fecha_pago,
            pa.referencia
        FROM pago pa
        INNER JOIN pedido pe
            ON pe.id_pedido = pa.id_pedido
        WHERE pe.id_usuario = ?
        ORDER BY pa.fecha_pago DESC, pa.id_pago DESC
    `).all(idUsuario);
}

export function obtenerPorId(idPago, idUsuario) {
    return db.prepare(`
        SELECT
            pa.id_pago,
            pa.id_pedido,
            pa.metodo,
            pa.monto,
            pa.estado,
            pa.fecha_pago,
            pa.referencia
        FROM pago pa
        INNER JOIN pedido pe
            ON pe.id_pedido = pa.id_pedido
        WHERE pa.id_pago = ?
          AND pe.id_usuario = ?
    `).get(idPago, idUsuario);
}

export function obtenerPedido(idPedido, idUsuario) {
    return db.prepare(`
        SELECT
            id_pedido,
            estado,
            total
        FROM pedido
        WHERE id_pedido = ?
          AND id_usuario = ?
    `).get(idPedido, idUsuario);
}

// Registra un pago y confirma el pedido: descuenta inventario, cambia el estado
// a PROCESANDO y retira los productos del carrito, todo en una transacción.
export function registrarPago(idPedido, idUsuario, { metodo, monto, estado, referencia }) {
    const transaccion = db.transaction(() => {

        // Comprobar que el pedido pertenece al usuario y sigue pendiente.
        const pedido = db.prepare(`
            SELECT id_pedido, id_usuario, estado, total
            FROM pedido
            WHERE id_pedido = ?
              AND id_usuario = ?
        `).get(idPedido, idUsuario);

        if (!pedido) {
            const error = new Error("Pedido no encontrado.");
            error.status = 404;
            throw error;
        }

        if (pedido.estado !== "PENDIENTE") {
            const error = new Error(
                "El pedido ya no está pendiente de pago."
            );
            error.status = 409;
            throw error;
        }

        // Evitar registrar más de un pago para el mismo pedido.
        const pagoExistente = db.prepare(`
            SELECT id_pago
            FROM pago
            WHERE id_pedido = ?
        `).get(idPedido);

        if (pagoExistente) {
            const error = new Error(
                "Este pedido ya tiene un pago registrado."
            );
            error.status = 409;
            throw error;
        }

        // Comprobar que el monto coincida con el pedido.
        if (Number(monto) !== Number(pedido.total)) {
            const error = new Error(
                "El monto del pago no coincide con el total del pedido."
            );
            error.status = 400;
            throw error;
        }

        // Obtener los productos del pedido.
        const productos = db.prepare(`
            SELECT
                dp.id_producto,
                dp.cantidad,
                p.nombre,
                p.stock,
                p.disponibilidad
            FROM detalle_pedido dp
            INNER JOIN producto p
                ON p.id_producto = dp.id_producto
            WHERE dp.id_pedido = ?
        `).all(idPedido);

        if (productos.length === 0) {
            const error = new Error(
                "El pedido no contiene productos."
            );
            error.status = 400;
            throw error;
        }

        // Comprobar disponibilidad y stock.
        for (const producto of productos) {
            if (producto.disponibilidad !== "ACTIVO") {
                const error = new Error(
                    `El producto "${producto.nombre}" ya no está disponible.`
                );
                error.status = 409;
                throw error;
            }

            if (producto.stock < producto.cantidad) {
                const error = new Error(
                    `Stock insuficiente para "${producto.nombre}". Disponible: ${producto.stock}.`
                );
                error.status = 409;
                throw error;
            }
        }

        // Registrar el pago. La fecha (UTC) solo se pone si el pago ya se cobró.
        const resultado = db.prepare(`
            INSERT INTO pago (
                id_pedido,
                metodo,
                monto,
                estado,
                fecha_pago,
                referencia
            )
            VALUES (
                ?,
                ?,
                ?,
                ?,
                CASE WHEN ? = 'APROBADO' THEN CURRENT_TIMESTAMP END,
                ?
            )
        `).run(idPedido, metodo, monto, estado, estado, referencia);

        const idPago = Number(resultado.lastInsertRowid);

        // Descontar el inventario.
        const descontarStock = db.prepare(`
            UPDATE producto
            SET stock = stock - ?
            WHERE id_producto = ?
              AND stock >= ?
              AND disponibilidad = 'ACTIVO'
        `);

        for (const producto of productos) {
            const actualizacionStock = descontarStock.run(
                producto.cantidad,
                producto.id_producto,
                producto.cantidad
            );

            if (actualizacionStock.changes === 0) {
                const error = new Error(
                    `No fue posible descontar el stock de "${producto.nombre}".`
                );
                error.status = 409;
                throw error;
            }
        }

        // Cambiar el estado del pedido.
        const actualizacionPedido = db.prepare(`
            UPDATE pedido
            SET estado = 'PROCESANDO'
            WHERE id_pedido = ?
              AND id_usuario = ?
              AND estado = 'PENDIENTE'
        `).run(idPedido, idUsuario);

        if (actualizacionPedido.changes === 0) {
            const error = new Error(
                "No fue posible actualizar el estado del pedido."
            );
            error.status = 409;
            throw error;
        }

        // Retirar del carrito los artículos incluidos en el pedido.
        const carrito = db.prepare(`
            SELECT id_carrito
            FROM carrito
            WHERE id_usuario = ?
        `).get(idUsuario);

        if (carrito) {
            const eliminarProductoCarrito = db.prepare(`
                DELETE FROM detalle_carrito
                WHERE id_carrito = ?
                  AND id_producto = ?
                  AND cantidad = ?
            `);

            for (const producto of productos) {
                eliminarProductoCarrito.run(
                    carrito.id_carrito,
                    producto.id_producto,
                    producto.cantidad
                );
            }
        }

        return idPago;
    });

    return transaccion();
}