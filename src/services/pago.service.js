import * as pagoRepository from "../repositories/pago.repository.js";
import * as paypalService from "./paypal.service.js";

function errorApi(mensaje, status = 400) {
    const error = new Error(mensaje);
    error.status = status;
    return error;
}

function validarId(id) {
    const numero = Number(id);

    if (!Number.isInteger(numero) || numero <= 0) {
        throw errorApi("El identificador no es válido.");
    }

    return numero;
}

// Comprueba que el pedido sea del usuario y siga pendiente de pago.
function obtenerPedidoPendiente(idUsuario, datos) {
    if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
        throw errorApi("Debes proporcionar los datos del pago.");
    }

    const idUsuarioValidado = validarId(idUsuario);
    const idPedido = validarId(datos.id_pedido);

    const pedido = pagoRepository.obtenerPedido(idPedido, idUsuarioValidado);

    if (!pedido) {
        throw errorApi("Pedido no encontrado.", 404);
    }

    if (pedido.estado !== "PENDIENTE") {
        throw errorApi("El pedido no está pendiente de pago.", 409);
    }

    return { idUsuario: idUsuarioValidado, pedido };
}

// Revisa que la captura de PayPal corresponda exactamente al pedido.
export function validarCaptura(captura, pedido) {
    const cobro = captura?.purchase_units?.[0]?.payments?.captures?.[0];

    if (captura?.status !== "COMPLETED" || cobro?.status !== "COMPLETED") {
        throw errorApi("PayPal no confirmó el pago.", 409);
    }

    if (cobro.amount?.currency_code !== "MXN" || Number(cobro.amount?.value) !== Number(pedido.total)) {
        throw errorApi("El monto cobrado por PayPal no coincide con el pedido.", 409);
    }

    if (cobro.custom_id !== undefined && cobro.custom_id !== String(pedido.id_pedido)) {
        throw errorApi("El pago de PayPal no corresponde a este pedido.", 409);
    }

    return cobro;
}

export function obtenerTodos(idUsuario) {
    return pagoRepository.obtenerTodos(idUsuario);
}

export function obtenerPorId(id, idUsuario) {
    const idPago = validarId(id);

    const pago = pagoRepository.obtenerPorId(idPago, idUsuario);

    if (!pago) {
        throw errorApi("Pago no encontrado.", 404);
    }

    return pago;
}

export function obtenerConfigPaypal() {
    return { clientId: paypalService.obtenerClientId() };
}

// Efectivo contra entrega: el pago queda pendiente hasta que se entrega el pedido.
export function pagarEfectivo(idUsuario, datos) {
    const { idUsuario: usuario, pedido } = obtenerPedidoPendiente(idUsuario, datos);

    const idPago = pagoRepository.registrarPago(pedido.id_pedido, usuario, {
        metodo: "EFECTIVO",
        monto: Number(pedido.total),
        estado: "PENDIENTE",
        referencia: `EFE-${Date.now()}`
    });

    return pagoRepository.obtenerPorId(idPago, usuario);
}

export async function crearOrdenPaypal(idUsuario, datos) {
    const { pedido } = obtenerPedidoPendiente(idUsuario, datos);

    const orden = await paypalService.crearOrden(pedido.id_pedido, pedido.total);

    return { orderId: orden.id };
}

export async function capturarPaypal(idUsuario, datos) {
    const { idUsuario: usuario, pedido } = obtenerPedidoPendiente(idUsuario, datos);

    const captura = await paypalService.capturarOrden(datos.order_id);

    let cobro;

    try {
        cobro = validarCaptura(captura, pedido);
    } catch (error) {
        console.error(`Captura de PayPal inconsistente para el pedido ${pedido.id_pedido}:`, JSON.stringify(captura));
        throw error;
    }

    const idPago = pagoRepository.registrarPago(pedido.id_pedido, usuario, {
        metodo: "PAYPAL",
        monto: Number(pedido.total),
        estado: "APROBADO",
        referencia: cobro.id
    });

    return pagoRepository.obtenerPorId(idPago, usuario);
}