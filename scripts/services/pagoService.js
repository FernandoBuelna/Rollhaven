function validarPedido(idPedido) {
    if (!Number.isInteger(Number(idPedido)) || Number(idPedido) <= 0) {
        throw new Error("El pedido no es válido.");
    }
}

const pagoService = {
    obtenerPagos: async () => {
        return await pagoRepository.obtenerTodos();
    },

    obtenerPago: async (id) => {
        const respuesta = await pagoRepository.obtenerPorId(id);
        return respuesta.pago || respuesta;
    },

    obtenerConfigPaypal: async () => {
        return await pagoRepository.obtenerConfigPaypal();
    },

    // Efectivo contra entrega: el pago queda pendiente hasta la entrega.
    pagarEfectivo: async (idPedido) => {
        validarPedido(idPedido);

        const respuesta = await pagoRepository.pagarEfectivo(idPedido);
        return respuesta.pago;
    },

    // Devuelve { orderId }, que es lo que espera el SDK de PayPal.
    crearOrdenPaypal: async (idPedido) => {
        validarPedido(idPedido);

        return await pagoRepository.crearOrdenPaypal(idPedido);
    },

    capturarPaypal: async (idPedido, idOrden) => {
        validarPedido(idPedido);

        const respuesta = await pagoRepository.capturarPaypal(idPedido, idOrden);
        return respuesta.pago;
    }
};