import * as pedidoRepository from "../repositories/pedido.repository.js";

const COSTOS_ENVIO = {
    estandar: 80,
    express: 150
};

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

function obtenerCostoEnvio(metodoEnvio) {
    if (typeof metodoEnvio !== "string" || !Object.hasOwn(COSTOS_ENVIO, metodoEnvio)) {
        throw errorApi("Selecciona un método de envío válido.");
    }

    return COSTOS_ENVIO[metodoEnvio];
}

export function obtenerTodos(idUsuario) {
    return pedidoRepository.obtenerTodos(idUsuario);
}

export function obtenerPorId(id, idUsuario) {
    const idPedido = validarId(id);

    const pedido = pedidoRepository.obtenerPorId(
        idPedido,
        idUsuario
    );

    if (!pedido) {
        throw errorApi("Pedido no encontrado.", 404);
    }

    return pedido;
}

export function crear(idUsuario, datos) {
    if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
        throw errorApi("Debes proporcionar los datos del pedido.");
    }

    const idDireccion = validarId(datos.id_direccion);
    const costoEnvio = obtenerCostoEnvio(datos.metodo_envio);

    return pedidoRepository.crearDesdeCarrito(
        idUsuario,
        idDireccion,
        costoEnvio
    );
}