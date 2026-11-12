
import * as pagoService from "../services/pago.service.js";

export function obtenerTodos(req, res, next) {
    try {
        const pagos = pagoService.obtenerTodos(
            req.usuario.id_usuario
        );

        res.json(pagos);
    } catch (error) {
        next(error);
    }
}

export function obtenerPorId(req, res, next) {
    try {
        const pago = pagoService.obtenerPorId(
            req.params.id,
            req.usuario.id_usuario
        );

        res.json(pago);
    } catch (error) {
        next(error);
    }
}

export function simular(req, res, next) {
    try {
        const pago = pagoService.simular(
            req.usuario.id_usuario,
            req.body
        );

        res.status(201).json({
            mensaje: "Pago simulado correctamente.",
            pago
        });
    } catch (error) {
        next(error);
    }
}
