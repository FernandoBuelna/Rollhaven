const pagoRepository = {
    obtenerTodos: async () => {
        return await api.get("/pagos");
    },

    obtenerPorId: async (id) => {
        return await api.get(`/pagos/${Number(id)}`);
    },

    obtenerConfigPaypal: async () => {
        return await api.get("/pagos/paypal/config");
    },

    pagarEfectivo: async (idPedido) => {
        return await api.post("/pagos/efectivo", {
            id_pedido: Number(idPedido)
        });
    },

    crearOrdenPaypal: async (idPedido) => {
        return await api.post("/pagos/paypal/orden", {
            id_pedido: Number(idPedido)
        });
    },

    capturarPaypal: async (idPedido, idOrden) => {
        return await api.post("/pagos/paypal/capturar", {
            id_pedido: Number(idPedido),
            order_id: idOrden
        });
    }
};