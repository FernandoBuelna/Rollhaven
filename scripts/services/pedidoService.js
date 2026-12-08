const pedidoService = {
    crearPedido: async (idDireccion, metodoEnvio, metodoPago = "SIMULADO") => {
        const sesion = await usuarioService.obtenerSesion();

        if (!sesion) {
            throw new Error("Debes iniciar sesión para comprar.");
        }

        if (!Number.isInteger(Number(idDireccion)) || Number(idDireccion) <= 0) {
            throw new Error("Selecciona una dirección válida.");
        }

        if (!["estandar", "express"].includes(metodoEnvio)) {
            throw new Error("Selecciona un método de envío válido.");
        }

        const respuesta = await pedidoRepository.agregar({
            id_direccion: Number(idDireccion),
            metodo_envio: metodoEnvio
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