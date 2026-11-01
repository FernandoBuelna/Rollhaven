const usuarioRepository = {
    obtenerTodos: async () => {
        return JSON.parse(localStorage.getItem("rollhaven_usuarios")) || [];
    },

    obtenerPorId: async (id) => {
        const usuarios = JSON.parse(localStorage.getItem("rollhaven_usuarios")) || [];
        return usuarios.find(usuario => usuario.id === Number(id));
    },

    obtenerPorCorreo: async (correo) => {
        const usuarios = JSON.parse(localStorage.getItem("rollhaven_usuarios")) || [];

        return usuarios.find(
            usuario => usuario.correo.toLowerCase() === correo.toLowerCase()
        );
    },

    guardarTodos: async (usuarios) => {
        localStorage.setItem("rollhaven_usuarios", JSON.stringify(usuarios));
    },

    agregar: async (usuario) => {
        const usuarios = JSON.parse(localStorage.getItem("rollhaven_usuarios")) || [];

        usuario.id = usuarios.length > 0
            ? Math.max(...usuarios.map(u => u.id)) + 1
            : 1;

        usuarios.push(usuario);

        localStorage.setItem("rollhaven_usuarios", JSON.stringify(usuarios));

        return usuario;
    },

    actualizar: async (usuarioActualizado) => {
        const usuarios = JSON.parse(localStorage.getItem("rollhaven_usuarios")) || [];

        const indice = usuarios.findIndex(
            usuario => usuario.id === Number(usuarioActualizado.id)
        );

        if (indice === -1) return false;

        usuarios[indice] = usuarioActualizado;

        localStorage.setItem("rollhaven_usuarios", JSON.stringify(usuarios));

        return true;
    },

    eliminar: async (id) => {
        const usuarios = JSON.parse(localStorage.getItem("rollhaven_usuarios")) || [];

        const actualizados = usuarios.filter(
            usuario => usuario.id !== Number(id)
        );

        localStorage.setItem("rollhaven_usuarios", JSON.stringify(actualizados));

        return usuarios.length !== actualizados.length;
    }
};