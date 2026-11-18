
const pedidoService = {
    crearPedido: async (idDireccion, costoEnvio = 0, metodoPago = "SIMULADO") => {
        const sesion = await usuarioService.obtenerSesion();

        if (!sesion) {
            throw new Error("Debes iniciar sesión para comprar.");
        }

        if (!Number.isInteger(Number(idDireccion)) || Number(idDireccion) <= 0) {
            throw new Error("Selecciona una dirección válida.");
        }

        if (!Number.isFinite(Number(costoEnvio)) || Number(costoEnvio) < 0) {
            throw new Error("El costo de envío no es válido.");
        }

        const respuesta = await pedidoRepository.agregar({
            id_direccion: Number(idDireccion),
            costo_envio: Number(costoEnvio)
        });

        return {
            ...respuesta.pedido,
            id: respuesta.pedido.id_pedido
        };
    },

    obtenerPedidos: async () => {
        return await pedidoRepository.obtenerTodos();
    },

    obtenerPedido: async (id) => {
        const respuesta = await pedidoRepository.obtenerPorId(id);
        return respuesta.pedido || respuesta;
    },

    obtenerPedidosUsuario: async () => {
        return await pedidoRepository.obtenerPorUsuario();
    }
};
