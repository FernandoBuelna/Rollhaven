
const usuarioService = {
    normalizarUsuario: (usuario) => ({
        id: usuario.id_usuario,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        correo: usuario.correo,
        telefono: usuario.telefono,
        rol: usuario.rol,
        activo: usuario.activo === 1 || usuario.activo === true
    }),

    registrarUsuario: async (usuario) => {
        if (!usuario.nombre || !usuario.correo || !usuario.contrasena) {
            throw new Error("Todos los campos obligatorios deben completarse");
        }

        const correo = usuario.correo.trim().toLowerCase();

        const respuesta = await usuarioRepository.registrar({
            ...usuario,
            correo
        });

        return respuesta;
    },

    iniciarSesion: async (correo, contrasena) => {
        const respuesta = await usuarioRepository.iniciarSesion(
            correo.trim().toLowerCase(),
            contrasena
        );

        if (!respuesta.token || !respuesta.usuario) {
            throw new Error("El servidor no devolvió una sesión válida");
        }

        const usuario = usuarioService.normalizarUsuario(
            respuesta.usuario
        );

        localStorage.setItem("rollhaven_token", respuesta.token);
        localStorage.setItem("rollhaven_sesion", JSON.stringify(usuario));

        return usuario;
    },

    cerrarSesion: async () => {
        localStorage.removeItem("rollhaven_token");
        localStorage.removeItem("rollhaven_sesion");
    },

    obtenerSesion: async () => {
        return JSON.parse(
            localStorage.getItem("rollhaven_sesion")
        ) || null;
    },

    obtenerUsuario: async () => {
        const respuesta = await usuarioRepository.obtenerPerfil();
        const usuario = usuarioService.normalizarUsuario(respuesta.usuario || respuesta);

        localStorage.setItem("rollhaven_sesion", JSON.stringify(usuario));

        return usuario;
    },

    actualizarUsuario: async (usuario) => {
        const respuesta = await usuarioRepository.actualizarPerfil(usuario);
        const actualizado = usuarioService.normalizarUsuario(
            respuesta.usuario || respuesta
        );

        localStorage.setItem(
            "rollhaven_sesion",
            JSON.stringify(actualizado)
        );

        return true;
    }
};
