
const usuarioRepository = {
    registrar: async (usuario) => {
        return await api.post("/usuarios/registro", usuario);
    },

    iniciarSesion: async (correo, contrasena) => {
        return await api.post("/usuarios/login", {
            correo,
            contrasena
        });
    },

    obtenerPerfil: async () => {
        return await api.get("/usuarios/perfil");
    },

    actualizarPerfil: async (usuario) => {
        return await api.put("/usuarios/perfil", usuario);
    }
};
