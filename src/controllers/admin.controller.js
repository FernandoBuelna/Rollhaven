import * as adminService from "../services/admin.service.js";

export function obtenerResumen(req, res, next) {
    try {
        res.json(adminService.obtenerResumen());
    } catch (error) {
        next(error);
    }
}

export function obtenerPedidos(req, res, next) {
    try {
        res.json(adminService.obtenerPedidos());
    } catch (error) {
        next(error);
    }
}

export function obtenerPedido(req, res, next) {
    try {
        res.json(adminService.obtenerPedido(req.params.id));
    } catch (error) {
        next(error);
    }
}

export function actualizarEstadoPedido(req, res, next) {
    try {
        res.json(adminService.actualizarEstadoPedido(req.params.id, req.body));
    } catch (error) {
        next(error);
    }
}

export function obtenerUsuarios(req, res, next) {
    try {
        res.json(adminService.obtenerUsuarios());
    } catch (error) {
        next(error);
    }
}

export function obtenerUsuario(req, res, next) {
    try {
        res.json(adminService.obtenerUsuario(req.params.id));
    } catch (error) {
        next(error);
    }
}

export function actualizarUsuario(req, res, next) {
    try {
        res.json(adminService.actualizarUsuario(req.params.id, req.body, req.usuario.id_usuario));
    } catch (error) {
        next(error);
    }
}