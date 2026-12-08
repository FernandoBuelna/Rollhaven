import * as olapService from "../services/olap.service.js";

export function obtenerOpciones(req, res, next) {
    try {
        res.json(olapService.obtenerOpciones());
    } catch (error) {
        next(error);
    }
}

export function consultar(req, res, next) {
    try {
        res.json(olapService.consultar(req.query));
    } catch (error) {
        next(error);
    }
}