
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

        localStorage.setItem(CLAVE_TOKEN, respuesta.token);
        localStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));

        return usuario;
    },

    cerrarSesion: async () => {
        localStorage.removeItem(CLAVE_TOKEN);
        localStorage.removeItem(CLAVE_SESION);
    },

    obtenerSesion: async () => {
        return JSON.parse(
            localStorage.getItem(CLAVE_SESION)
        ) || null;
    },

    obtenerUsuario: async () => {
        const respuesta = await usuarioRepository.obtenerPerfil();
        const usuario = usuarioService.normalizarUsuario(respuesta.usuario || respuesta);

        localStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));

        return usuario;
    },

    actualizarUsuario: async (usuario) => {
        const respuesta = await usuarioRepository.actualizarPerfil(usuario);
        const actualizado = usuarioService.normalizarUsuario(
            respuesta.usuario || respuesta
        );

        localStorage.setItem(
            CLAVE_SESION,
            JSON.stringify(actualizado)
        );

        return true;
    }
};
