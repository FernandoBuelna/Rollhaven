
import * as carritoRepository from "../repositories/carrito.repository.js";

function errorApi(mensaje, status = 400) {
    const error = new Error(mensaje);
    error.status = status;
    return error;
}

function validarId(id) {
    const numero = Number(id);

    if (!Number.isInteger(numero) || numero <= 0) {
        throw errorApi("El identificador del producto no es válido.");
    }

    return numero;
}

function validarCantidad(cantidad) {
    const numero = Number(cantidad);

    if (!Number.isInteger(numero) || numero <= 0) {
        throw errorApi("La cantidad debe ser un número entero mayor que cero.");
    }

    return numero;
}

export function obtenerCarrito(idUsuario) {
    return carritoRepository.obtenerContenido(idUsuario);
}

export function agregarProducto(idUsuario, datos) {
    if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
        throw errorApi("Debes proporcionar los datos del producto.");
    }

    const idProducto = validarId(datos.id_producto);
    const cantidad = validarCantidad(datos.cantidad);

    return carritoRepository.agregarProducto(
        idUsuario,
        idProducto,
        cantidad
    );
}

export function actualizarCantidad(idUsuario, idProducto, datos) {
    if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
        throw errorApi("Debes proporcionar la nueva cantidad.");
    }

    const productoId = validarId(idProducto);
    const cantidad = validarCantidad(datos.cantidad);

    return carritoRepository.actualizarCantidad(
        idUsuario,
        productoId,
        cantidad
    );
}

export function eliminarProducto(idUsuario, idProducto) {
    const productoId = validarId(idProducto);

    const eliminado = carritoRepository.eliminarProducto(
        idUsuario,
        productoId
    );

    if (!eliminado) {
        throw errorApi("El producto no está en tu carrito.", 404);
    }

    return true;
}

export function vaciarCarrito(idUsuario) {
    return carritoRepository.vaciarCarrito(idUsuario);
}
