
import * as carritoService from "../services/carrito.service.js";

export function obtenerCarrito(req, res, next) {
    try {
        const carrito = carritoService.obtenerCarrito(
            req.usuario.id_usuario
        );

        res.json(carrito);
    } catch (error) {
        next(error);
    }
}

export function agregarProducto(req, res, next) {
    try {
        const carrito = carritoService.agregarProducto(
            req.usuario.id_usuario,
            req.body
        );

        res.status(201).json({
            mensaje: "Producto agregado al carrito correctamente.",
            carrito
        });
    } catch (error) {
        next(error);
    }
}

export function actualizarCantidad(req, res, next) {
    try {
        const carrito = carritoService.actualizarCantidad(
            req.usuario.id_usuario,
            req.params.idProducto,
            req.body
        );

        res.json({
            mensaje: "Cantidad actualizada correctamente.",
            carrito
        });
    } catch (error) {
        next(error);
    }
}

export function eliminarProducto(req, res, next) {
    try {
        carritoService.eliminarProducto(
            req.usuario.id_usuario,
            req.params.idProducto
        );

        res.json({
            mensaje: "Producto eliminado del carrito correctamente."
        });
    } catch (error) {
        next(error);
    }
}

export function vaciarCarrito(req, res, next) {
    try {
        const carrito = carritoService.vaciarCarrito(
            req.usuario.id_usuario
        );

        res.json({
            mensaje: "Carrito vaciado correctamente.",
            carrito
        });
    } catch (error) {
        next(error);
    }
}
