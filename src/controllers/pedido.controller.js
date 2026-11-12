
import * as pedidoService from "../services/pedido.service.js";

export function obtenerTodos(req, res, next) {
    try {
        const pedidos = pedidoService.obtenerTodos(
            req.usuario.id_usuario
        );

        res.json(pedidos);
    } catch (error) {
        next(error);
    }
}

export function obtenerPorId(req, res, next) {
    try {
        const pedido = pedidoService.obtenerPorId(
            req.params.id,
            req.usuario.id_usuario
        );

        res.json(pedido);
    } catch (error) {
        next(error);
    }
}

export function crear(req, res, next) {
    try {
        const pedido = pedidoService.crear(
            req.usuario.id_usuario,
            req.body
        );

        res.status(201).json({
            mensaje: "Pedido creado correctamente.",
            pedido
        });
    } catch (error) {
        next(error);
    }
}
