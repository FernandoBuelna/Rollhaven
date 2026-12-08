import * as pagoService from "../services/pago.service.js";

export function obtenerTodos(req, res, next) {
    try {
        res.json(pagoService.obtenerTodos(req.usuario.id_usuario));
    } catch (error) {
        next(error);
    }
}

export function obtenerPorId(req, res, next) {
    try {
        res.json(pagoService.obtenerPorId(req.params.id, req.usuario.id_usuario));
    } catch (error) {
        next(error);
    }
}

export function obtenerConfigPaypal(req, res, next) {
    try {
        res.json(pagoService.obtenerConfigPaypal());
    } catch (error) {
        next(error);
    }
}

export function pagarEfectivo(req, res, next) {
    try {
        const pago = pagoService.pagarEfectivo(req.usuario.id_usuario, req.body);

        res.status(201).json({
            mensaje: "Pedido confirmado. Pagarás en efectivo al recibirlo.",
            pago
        });
    } catch (error) {
        next(error);
    }
}

export async function crearOrdenPaypal(req, res, next) {
    try {
        res.json(await pagoService.crearOrdenPaypal(req.usuario.id_usuario, req.body));
    } catch (error) {
        next(error);
    }
}

export async function capturarPaypal(req, res, next) {
    try {
        const pago = await pagoService.capturarPaypal(req.usuario.id_usuario, req.body);

        res.status(201).json({
            mensaje: "Pago con PayPal aprobado.",
            pago
        });
    } catch (error) {
        next(error);
    }
}