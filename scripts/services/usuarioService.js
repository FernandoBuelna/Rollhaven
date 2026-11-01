const usuarioService = {
    obtenerUsuarios: async () => {
        return await usuarioRepository.obtenerTodos();
    },

    obtenerUsuario: async (id) => {
        const usuario = await usuarioRepository.obtenerPorId(id);

        if (!usuario) {
            throw new Error("Usuario no encontrado");
        }

        return usuario;
    },

    registrarUsuario: async (usuario) => {
        if (!usuario.nombre || !usuario.correo || !usuario.contrasena) {
            throw new Error("Todos los campos obligatorios deben completarse");
        }

        const correo = usuario.correo.trim().toLowerCase();

        const existente = await usuarioRepository.obtenerPorCorreo(correo);

        if (existente) {
            throw new Error("El correo ya está registrado");
        }

        usuario.correo = correo;
        usuario.rol = "CLIENTE";
        usuario.activo = true;

        return await usuarioRepository.agregar(usuario);
    },

    iniciarSesion: async (correo, contrasena) => {
        const usuario = await usuarioRepository.obtenerPorCorreo(
            correo.trim().toLowerCase()
        );

        if (!usuario || usuario.contrasena !== contrasena) {
            throw new Error("Correo o contraseña incorrectos");
        }

        if (!usuario.activo) {
            throw new Error("Esta cuenta se encuentra desactivada");
        }

        const sesion = {
            id: usuario.id,
            nombre: usuario.nombre,
            correo: usuario.correo,
            rol: usuario.rol
        };

        localStorage.setItem("rollhaven_sesion", JSON.stringify(sesion));

        return sesion;
    },

    cerrarSesion: async () => {
        localStorage.removeItem("rollhaven_sesion");
    },

    obtenerSesion: async () => {
        return JSON.parse(localStorage.getItem("rollhaven_sesion")) || null;
    },

    actualizarUsuario: async (usuario) => {
        if (!usuario.nombre || !usuario.correo) {
            throw new Error("El nombre y correo son obligatorios");
        }

        const existente = await usuarioRepository.obtenerPorCorreo(
            usuario.correo.trim().toLowerCase()
        );

        if (existente && existente.id !== Number(usuario.id)) {
            throw new Error("El correo ya pertenece a otro usuario");
        }

        usuario.correo = usuario.correo.trim().toLowerCase();

        const actualizado = await usuarioRepository.actualizar(usuario);

        if (!actualizado) {
            throw new Error("No se pudo actualizar el usuario");
        }

        const sesion = await usuarioService.obtenerSesion();

        if (sesion && sesion.id === Number(usuario.id)) {
            localStorage.setItem("rollhaven_sesion", JSON.stringify({
                id: usuario.id,
                nombre: usuario.nombre,
                correo: usuario.correo,
                rol: usuario.rol
            }));
        }

        return true;
    },

    eliminarUsuario: async (id) => {
        const eliminado = await usuarioRepository.eliminar(id);

        if (!eliminado) {
            throw new Error("No se encontró el usuario");
        }

        return true;
    }
};