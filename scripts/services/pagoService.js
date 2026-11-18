
const pagoService = {
    simularPago: async (idPedido, monto) => {
        if (!Number.isInteger(Number(idPedido)) || Number(idPedido) <= 0) {
            throw new Error("El pedido no es válido.");
        }

        if (!Number.isFinite(Number(monto)) || Number(monto) <= 0) {
            throw new Error("El monto del pago no es válido.");
        }

        const respuesta = await pagoRepository.simular(idPedido, monto);

        return respuesta.pago;
    },

    obtenerPagos: async () => {
        return await pagoRepository.obtenerTodos();
    },

    obtenerPago: async (id) => {
        const respuesta = await pagoRepository.obtenerPorId(id);
        return respuesta.pago || respuesta;
    }
};
