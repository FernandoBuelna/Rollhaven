
import * as usuarioService from "../services/usuario.service.js";

export async function registrarUsuario(req, res, next) {
    try {
        const usuario = await usuarioService.registrarUsuario(req.body);

        res.status(201).json({
            mensaje: "Usuario registrado correctamente.",
            usuario
        });
    } catch (error) {
        next(error);
    }
}

export async function iniciarSesion(req, res, next) {
    try {
        const resultado = await usuarioService.iniciarSesion(req.body);

        res.json(resultado);
    } catch (error) {
        next(error);
    }
}

export function obtenerPerfil(req, res, next) {
    try {
        const usuario = usuarioService.obtenerPerfil(
            req.usuario.id_usuario
        );

        res.json(usuario);
    } catch (error) {
        next(error);
    }
}

export function actualizarPerfil(req, res, next) {
    try {
        const usuario = usuarioService.actualizarPerfil(
            req.usuario.id_usuario,
            req.body
        );

        res.json({
            mensaje: "Perfil actualizado correctamente.",
            usuario
        });
    } catch (error) {
        next(error);
    }
}
