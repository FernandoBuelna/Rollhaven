
const pedidoRepository = {
    obtenerTodos: async () => {
        return await api.get("/pedidos");
    },

    obtenerPorId: async (id) => {
        return await api.get(`/pedidos/${Number(id)}`);
    },

    obtenerPorUsuario: async () => {
        return await api.get("/pedidos");
    },

    agregar: async (pedido) => {
        return await api.post("/pedidos", pedido);
    }
};
