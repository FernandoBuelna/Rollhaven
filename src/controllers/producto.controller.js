
import * as productoService from "../services/producto.service.js";

export function obtenerProductos(req, res, next) {
    try {
        const productos = productoService.obtenerProductos();
        res.json(productos);
    } catch (error) {
        next(error);
    }
}

export function obtenerProducto(req, res, next) {
    try {
        const producto = productoService.obtenerProducto(
            Number(req.params.id)
        );

        res.json(producto);
    } catch (error) {
        next(error);
    }
}

export function crearProducto(req, res, next) {
    try {
        const producto = productoService.crearProducto(req.body);

        res.status(201).json({
            mensaje: "Producto creado correctamente.",
            producto
        });
    } catch (error) {
        next(error);
    }
}

export function actualizarProducto(req, res, next) {
    try {
        const producto = productoService.actualizarProducto(
            Number(req.params.id),
            req.body
        );

        res.json({
            mensaje: "Producto actualizado correctamente.",
            producto
        });
    } catch (error) {
        next(error);
    }
}

export function eliminarProducto(req, res, next) {
    try {
        const resultado = productoService.eliminarProducto(
            Number(req.params.id)
        );

        res.json(resultado);
    } catch (error) {
        next(error);
    }
}
