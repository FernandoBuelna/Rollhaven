
const direccionRepository = {
    obtenerPorUsuario: async () => {
        return await api.get("/direcciones");
    },

    obtenerPorId: async (id) => {
        return await api.get(`/direcciones/${Number(id)}`);
    },

    agregar: async (direccion) => {
        return await api.post("/direcciones", direccion);
    },

    actualizar: async (id, direccion) => {
        return await api.put(
            `/direcciones/${Number(id)}`,
            direccion
        );
    },

    marcarPrincipal: async (id) => {
        return await api.patch(
            `/direcciones/${Number(id)}/principal`
        );
    },

    eliminar: async (id) => {
        return await api.delete(`/direcciones/${Number(id)}`);
    }
};
