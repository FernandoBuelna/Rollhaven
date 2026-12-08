import db from "../config/database.js";

// Cambios de estado permitidos para un pedido.
const TRANSICIONES = {
    PENDIENTE: ["CANCELADO"],
    PROCESANDO: ["ENVIADO", "CANCELADO"],
    ENVIADO: ["ENTREGADO"],
    ENTREGADO: [],
    CANCELADO: []
};

function errorApi(mensaje, status = 400) {
    return Object.assign(new Error(mensaje), { status });
}

function validarId(id) {
    const numero = Number(id);

    if (!Number.isInteger(numero) || numero <= 0) {
        throw errorApi("El identificador no es válido.");
    }

    return numero;
}

export function obtenerResumen() {
    const totales = db.prepare(`
        SELECT
            (SELECT COALESCE(SUM(total), 0)
             FROM pedido
             WHERE estado NOT IN ('PENDIENTE', 'CANCELADO')) AS ventas,
            (SELECT COUNT(*) FROM pedido) AS pedidos,
            (SELECT COUNT(*) FROM producto) AS productos,
            (SELECT COUNT(*) FROM usuario) AS usuarios
    `).get();

    const recientes = db.prepare(`
        SELECT
            p.id_pedido,
            u.nombre || ' ' || u.apellido AS cliente,
            p.fecha_pedido,
            p.total,
            p.estado
        FROM pedido p
        INNER JOIN usuario u
            ON u.id_usuario = p.id_usuario
        ORDER BY p.fecha_pedido DESC, p.id_pedido DESC
        LIMIT 5
    `).all();

    return { ...totales, recientes };
}

export function obtenerPedidos() {
    return db.prepare(`
        SELECT
            p.id_pedido,
            p.fecha_pedido,
            p.estado,
            p.subtotal,
            p.costo_envio,
            p.total,
            u.id_usuario,
            u.nombre || ' ' || u.apellido AS cliente,
            u.correo,
            (SELECT COALESCE(SUM(cantidad), 0)
             FROM detalle_pedido d
             WHERE d.id_pedido = p.id_pedido) AS productos
        FROM pedido p
        INNER JOIN usuario u
            ON u.id_usuario = p.id_usuario
        ORDER BY p.fecha_pedido DESC, p.id_pedido DESC
    `).all();
}

export function obtenerPedido(id) {
    const idPedido = validarId(id);

    const pedido = db.prepare(`
        SELECT
            p.*,
            u.nombre || ' ' || u.apellido AS cliente,
            u.correo,
            u.telefono AS telefono_cliente
        FROM pedido p
        INNER JOIN usuario u
            ON u.id_usuario = p.id_usuario
        WHERE p.id_pedido = ?
    `).get(idPedido);

    if (!pedido) {
        throw errorApi("Pedido no encontrado.", 404);
    }

    pedido.productos = db.prepare(`
        SELECT
            d.id_producto,
            pr.nombre,
            d.cantidad,
            d.precio_unitario,
            ROUND(d.cantidad * d.precio_unitario, 2) AS subtotal
        FROM detalle_pedido d
        INNER JOIN producto pr
            ON pr.id_producto = d.id_producto
        WHERE d.id_pedido = ?
    `).all(idPedido);

    pedido.direccion = db.prepare(`
        SELECT *
        FROM direccion_pedido
        WHERE id_pedido = ?
    `).get(idPedido) || null;

    pedido.pagos = db.prepare(`
        SELECT id_pago, metodo, monto, estado, fecha_pago, referencia
        FROM pago
        WHERE id_pedido = ?
        ORDER BY id_pago
    `).all(idPedido);

    pedido.estados_siguientes = TRANSICIONES[pedido.estado] || [];

    return pedido;
}

export function actualizarEstadoPedido(id, datos) {
    const idPedido = validarId(id);
    const nuevoEstado = datos?.estado;

    if (typeof nuevoEstado !== "string" || !Object.hasOwn(TRANSICIONES, nuevoEstado)) {
        throw errorApi("El estado no es válido.");
    }

    const actualizar = db.transaction(() => {
        const pedido = db.prepare(`
            SELECT id_pedido, estado
            FROM pedido
            WHERE id_pedido = ?
        `).get(idPedido);

        if (!pedido) {
            throw errorApi("Pedido no encontrado.", 404);
        }

        if (!TRANSICIONES[pedido.estado].includes(nuevoEstado)) {
            throw errorApi(
                `No se puede cambiar un pedido de ${pedido.estado} a ${nuevoEstado}.`,
                409
            );
        }

        // El stock solo se descontó si el pedido ya se pagó o se confirmó (PROCESANDO).
        if (nuevoEstado === "CANCELADO" && pedido.estado === "PROCESANDO") {
            db.prepare(`
                UPDATE producto
                SET stock = stock + (
                    SELECT d.cantidad
                    FROM detalle_pedido d
                    WHERE d.id_pedido = ? AND d.id_producto = producto.id_producto
                )
                WHERE id_producto IN (
                    SELECT id_producto FROM detalle_pedido WHERE id_pedido = ?
                )
            `).run(idPedido, idPedido);
        }

        // Al cancelar: el pago aprobado se reembolsa y el pendiente se rechaza.
        if (nuevoEstado === "CANCELADO") {
            db.prepare(`
                UPDATE pago
                SET estado = CASE estado
                    WHEN 'APROBADO' THEN 'REEMBOLSADO'
                    WHEN 'PENDIENTE' THEN 'RECHAZADO'
                    ELSE estado
                END
                WHERE id_pedido = ?
            `).run(idPedido);
        }

        // El pago en efectivo se cobra al entregar el pedido.
        if (nuevoEstado === "ENTREGADO") {
            db.prepare(`
                UPDATE pago
                SET estado = 'APROBADO', fecha_pago = CURRENT_TIMESTAMP
                WHERE id_pedido = ? AND metodo = 'EFECTIVO' AND estado = 'PENDIENTE'
            `).run(idPedido);
        }

        db.prepare(`
            UPDATE pedido
            SET estado = ?
            WHERE id_pedido = ?
        `).run(nuevoEstado, idPedido);
    });

    actualizar();

    return obtenerPedido(idPedido);
}

export function obtenerUsuarios() {
    return db.prepare(`
        SELECT
            u.id_usuario,
            u.nombre,
            u.apellido,
            u.correo,
            u.telefono,
            u.rol,
            u.activo,
            u.fecha_registro,
            COUNT(p.id_pedido) AS pedidos,
            COALESCE(SUM(CASE WHEN p.estado NOT IN ('PENDIENTE', 'CANCELADO') THEN p.total END), 0) AS total_comprado
        FROM usuario u
        LEFT JOIN pedido p
            ON p.id_usuario = u.id_usuario
        GROUP BY u.id_usuario
        ORDER BY u.fecha_registro DESC, u.id_usuario DESC
    `).all();
}

export function obtenerUsuario(id) {
    const idUsuario = validarId(id);

    const usuario = obtenerUsuarios().find(u => u.id_usuario === idUsuario);

    if (!usuario) {
        throw errorApi("Usuario no encontrado.", 404);
    }

    usuario.direcciones = db.prepare(`
        SELECT nombre_receptor, telefono, calle, numero, colonia,
               ciudad, estado, codigo_postal, es_principal
        FROM direccion
        WHERE id_usuario = ?
        ORDER BY es_principal DESC, id_direccion
    `).all(idUsuario);

    usuario.ultimos_pedidos = db.prepare(`
        SELECT id_pedido, fecha_pedido, estado, total
        FROM pedido
        WHERE id_usuario = ?
        ORDER BY fecha_pedido DESC, id_pedido DESC
        LIMIT 5
    `).all(idUsuario);

    return usuario;
}

// Permite cambiar el rol y activar o desactivar cuentas.
export function actualizarUsuario(id, datos, idAdminActual) {
    const idUsuario = validarId(id);

    if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
        throw errorApi("Debes enviar los datos del usuario.");
    }

    const actual = db.prepare(`
        SELECT id_usuario, rol, activo
        FROM usuario
        WHERE id_usuario = ?
    `).get(idUsuario);

    if (!actual) {
        throw errorApi("Usuario no encontrado.", 404);
    }

    let rol = actual.rol;
    let activo = actual.activo;

    if (datos.rol !== undefined) {
        if (!["CLIENTE", "ADMIN"].includes(datos.rol)) {
            throw errorApi("El rol no es válido.");
        }

        rol = datos.rol;
    }

    if (datos.activo !== undefined) {
        if (typeof datos.activo !== "boolean") {
            throw errorApi("El campo activo debe ser verdadero o falso.");
        }

        activo = datos.activo ? 1 : 0;
    }

    // Evita que el administrador se bloquee a sí mismo.
    if (idUsuario === idAdminActual && (rol !== "ADMIN" || activo !== 1)) {
        throw errorApi("No puedes quitarte el rol de administrador ni desactivar tu propia cuenta.", 409);
    }

    db.prepare(`
        UPDATE usuario
        SET rol = ?, activo = ?
        WHERE id_usuario = ?
    `).run(rol, activo, idUsuario);

    return obtenerUsuario(idUsuario);
}