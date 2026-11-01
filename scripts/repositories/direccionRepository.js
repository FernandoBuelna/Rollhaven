const direccionRepository = {
    obtenerTodas: async () => {
        return JSON.parse(localStorage.getItem("rollhaven_direcciones")) || [];
    },

    obtenerPorId: async (id) => {
        const direcciones = await direccionRepository.obtenerTodas();

        return direcciones.find(direccion => direccion.id === Number(id));
    },

    obtenerPorUsuario: async (idUsuario) => {
        const direcciones = await direccionRepository.obtenerTodas();

        return direcciones.filter(
            direccion => direccion.id_usuario === Number(idUsuario)
        );
    },

    guardarTodas: async (direcciones) => {
        localStorage.setItem("rollhaven_direcciones", JSON.stringify(direcciones));
    },

    agregar: async (direccion) => {
        const direcciones = await direccionRepository.obtenerTodas();

        direccion.id = direcciones.length > 0
            ? Math.max(...direcciones.map(d => d.id)) + 1
            : 1;

        direcciones.push(direccion);

        await direccionRepository.guardarTodas(direcciones);

        return direccion;
    },

    actualizar: async (direccionActualizada) => {
        const direcciones = await direccionRepository.obtenerTodas();

        const indice = direcciones.findIndex(
            direccion => direccion.id === Number(direccionActualizada.id)
        );

        if (indice === -1) return false;

        direcciones[indice] = direccionActualizada;

        await direccionRepository.guardarTodas(direcciones);

        return true;
    },

    eliminar: async (id) => {
        const direcciones = await direccionRepository.obtenerTodas();

        const actualizadas = direcciones.filter(
            direccion => direccion.id !== Number(id)
        );

        await direccionRepository.guardarTodas(actualizadas);

        return direcciones.length !== actualizadas.length;
    }
};