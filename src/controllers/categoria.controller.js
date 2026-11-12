
import * as categoriaService from "../services/categoria.service.js";

export function obtenerCategorias(req, res, next) {
    try {
        const categorias = categoriaService.obtenerCategorias();
        res.json(categorias);
    } catch (error) {
        next(error);
    }
}

export function obtenerCategoria(req, res, next) {
    try {
        const categoria = categoriaService.obtenerCategoria(
            Number(req.params.id)
        );

        res.json(categoria);
    } catch (error) {
        next(error);
    }
}

export function crearCategoria(req, res, next) {
    try {
        const categoria = categoriaService.crearCategoria(req.body);

        res.status(201).json({
            mensaje: "Categoría creada correctamente.",
            categoria
        });
    } catch (error) {
        next(error);
    }
}

export function actualizarCategoria(req, res, next) {
    try {
        const categoria = categoriaService.actualizarCategoria(
            Number(req.params.id),
            req.body
        );

        res.json({
            mensaje: "Categoría actualizada correctamente.",
            categoria
        });
    } catch (error) {
        next(error);
    }
}

export function eliminarCategoria(req, res, next) {
    try {
        const resultado = categoriaService.eliminarCategoria(
            Number(req.params.id)
        );

        res.json(resultado);
    } catch (error) {
        next(error);
    }
}
