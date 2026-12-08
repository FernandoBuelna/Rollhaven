// Debe usarse siempre después de autenticar(), porque depende de req.usuario.
export function soloAdmin(req, res, next) {
    const usuario = req.usuario;

    if (!usuario) {
        return res.status(401).json({
            error: "Debes iniciar sesión para acceder a este recurso."
        });
    }

    if (usuario.rol !== "ADMIN") {
        return res.status(403).json({
            error: "No tienes permisos para realizar esta acción."
        });
    }

    next();
}