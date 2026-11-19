import { verificarToken } from "../config/token.js";
import * as usuarioRepository from "../repositories/usuario.repository.js";

export async function autenticar(req, res, next) {
    try {
        const autorizacion = req.headers.authorization;

        if (!autorizacion || !autorizacion.startsWith("Bearer ")) {
            return res.status(401).json({
                error: "Debes iniciar sesión para acceder a este recurso."
            });
        }

        const token = autorizacion.slice(7).trim();

        if (!token) {
            return res.status(401).json({
                error: "Token no proporcionado."
            });
        }

        // Verifico que el token sea valido y obtengo el ID del usuario.
        const payload = await verificarToken(token);

        const id = Number(payload.sub);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(401).json({
                error: "Token inválido."
            });
        }

        // Compruebo que el usuario exista y que su cuenta siga activa.
        const usuario = usuarioRepository.obtenerPorId(id);

        if (!usuario || usuario.activo !== 1) {
            return res.status(401).json({
                error: "La cuenta no existe o está desactivada."
            });
        }

        req.usuario = usuario;

        next();
    } catch (error) {
        return res.status(401).json({
            error: "Token inválido o expirado."
        });
    }
}