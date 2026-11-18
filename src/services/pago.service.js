
import * as pagoRepository from "../repositories/pago.repository.js";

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

export function obtenerTodos(idUsuario) {
    return pagoRepository.obtenerTodos(idUsuario);
}

export function obtenerPorId(id, idUsuario) {
    const idPago = validarId(id);

    const pago = pagoRepository.obtenerPorId(
        idPago,
        idUsuario
    );

    if (!pago) {
        throw errorApi("Pago no encontrado.", 404);
    }

    return pago;
}

export function simular(idUsuario, datos) {
    if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
        throw errorApi("Debes proporcionar los datos del pago.");
    }

    const idUsuarioValidado = validarId(idUsuario);
    const idPedido = validarId(datos.id_pedido);

    const pedido = pagoRepository.obtenerPedido(
        idPedido,
        idUsuarioValidado
    );

    if (!pedido) {
        throw errorApi("Pedido no encontrado.", 404);
    }

    if (pedido.estado !== "PENDIENTE") {
        throw errorApi(
            "El pedido no está pendiente de pago.",
            409
        );
    }

    const monto = Number(datos.monto);

    if (!Number.isFinite(monto) || monto <= 0) {
        throw errorApi(
            "El monto del pago debe ser mayor que cero."
        );
    }

    if (monto !== Number(pedido.total)) {
        throw errorApi(
            `El monto debe coincidir con el total del pedido: ${pedido.total}.`,
            400
        );
    }

    const referencia = `SIM-${Date.now()}`;

    const idPago = pagoRepository.crearSimulado(
        idPedido,
        idUsuarioValidado,
        monto,
        referencia
    );

    return pagoRepository.obtenerPorId(
        idPago,
        idUsuarioValidado
    );
}
