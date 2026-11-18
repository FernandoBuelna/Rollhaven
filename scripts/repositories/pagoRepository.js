
const pagoRepository = {
    obtenerTodos: async () => {
        return await api.get("/pagos");
    },

    obtenerPorId: async (id) => {
        return await api.get(`/pagos/${Number(id)}`);
    },

    simular: async (idPedido, monto) => {
        return await api.post("/pagos/simular", {
            id_pedido: Number(idPedido),
            monto: Number(monto)
        });
    }
};
