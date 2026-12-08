import * as etlService from "../services/etl.service.js";

export async function ejecutar(req, res, next) {
    try {
        const resultado = await etlService.ejecutarEtl(req.usuario);

        res.json(resultado);
    } catch (error) {
        next(error);
    }
}

export function obtenerEstado(req, res, next) {
    try {
        res.json(etlService.obtenerEstado());
    } catch (error) {
        next(error);
    }
}

export function obtenerHistorial(req, res, next) {
    try {
        res.json(etlService.obtenerHistorial());
    } catch (error) {
        next(error);
    }
}

export function importarReportePowerBI(req, res, next) {
    try {
        res.json(etlService.importarReportePowerBI());
    } catch (error) {
        next(error);
    }
}