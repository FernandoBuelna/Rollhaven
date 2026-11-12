
import * as direccionService from "../services/direccion.service.js";

export function obtenerTodos(req, res, next) {
    try {
        const direcciones = direccionService.obtenerTodos(
            req.usuario.id_usuario
        );

        res.json(direcciones);
    } catch (error) {
        next(error);
    }
}

export function obtenerPorId(req, res, next) {
    try {
        const direccion = direccionService.obtenerPorId(
            req.params.id,
            req.usuario.id_usuario
        );

        res.json(direccion);
    } catch (error) {
        next(error);
    }
}

export function crear(req, res, next) {
    try {
        const direccion = direccionService.crear(
            req.usuario.id_usuario,
            req.body
        );

        res.status(201).json({
            mensaje: "Dirección registrada correctamente.",
            direccion
        });
    } catch (error) {
        next(error);
    }
}

export function actualizar(req, res, next) {
    try {
        const direccion = direccionService.actualizar(
            req.params.id,
            req.usuario.id_usuario,
            req.body
        );

        res.json({
            mensaje: "Dirección actualizada correctamente.",
            direccion
        });
    } catch (error) {
        next(error);
    }
}

export function marcarPrincipal(req, res, next) {
    try {
        const direccion = direccionService.marcarPrincipal(
            req.params.id,
            req.usuario.id_usuario
        );

        res.json({
            mensaje: "Dirección principal actualizada correctamente.",
            direccion
        });
    } catch (error) {
        next(error);
    }
}

export function eliminar(req, res, next) {
    try {
        direccionService.eliminar(
            req.params.id,
            req.usuario.id_usuario
        );

        res.json({
            mensaje: "Dirección eliminada correctamente."
        });
    } catch (error) {
        next(error);
    }
}
