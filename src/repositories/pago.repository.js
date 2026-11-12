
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


export function crearSimulado(idPedido, monto, referencia) {
    const transaccion = db.transaction(() => {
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
                'SIMULADO',
                ?,
                'APROBADO',
                datetime('now', 'localtime'),
                ?
            )
        `).run(idPedido, monto, referencia);

        const actualizacion = db.prepare(`
            UPDATE pedido
            SET estado = 'PROCESANDO'
            WHERE id_pedido = ?
              AND estado = 'PENDIENTE'
        `).run(idPedido);

        if (actualizacion.changes === 0) {
            throw new Error(
                "No fue posible actualizar el estado del pedido."
            );
        }

        return Number(resultado.lastInsertRowid);
    });

    return transaccion();
}

