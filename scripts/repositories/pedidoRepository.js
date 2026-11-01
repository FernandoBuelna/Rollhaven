const pedidoRepository = {
    obtenerTodos: async () => {
        return JSON.parse(localStorage.getItem("rollhaven_pedidos")) || [];
    },

    obtenerPorId: async (id) => {
        const pedidos = await pedidoRepository.obtenerTodos();

        return pedidos.find(pedido => pedido.id === Number(id));
    },

    obtenerPorUsuario: async (idUsuario) => {
        const pedidos = await pedidoRepository.obtenerTodos();

        return pedidos.filter(
            pedido => pedido.id_usuario === Number(idUsuario)
        );
    },

    guardarTodos: async (pedidos) => {
        localStorage.setItem("rollhaven_pedidos", JSON.stringify(pedidos));
    },

    agregar: async (pedido) => {
        const pedidos = await pedidoRepository.obtenerTodos();

        pedido.id = pedidos.length > 0
            ? Math.max(...pedidos.map(p => p.id)) + 1
            : 1;

        pedido.fecha_pedido = new Date().toISOString();

        pedidos.push(pedido);

        await pedidoRepository.guardarTodos(pedidos);

        return pedido;
    },

    actualizar: async (pedidoActualizado) => {
        const pedidos = await pedidoRepository.obtenerTodos();

        const indice = pedidos.findIndex(
            pedido => pedido.id === Number(pedidoActualizado.id)
        );

        if (indice === -1) return false;

        pedidos[indice] = pedidoActualizado;

        await pedidoRepository.guardarTodos(pedidos);

        return true;
    },

    eliminar: async (id) => {
        const pedidos = await pedidoRepository.obtenerTodos();

        const actualizados = pedidos.filter(
            pedido => pedido.id !== Number(id)
        );

        await pedidoRepository.guardarTodos(actualizados);

        return pedidos.length !== actualizados.length;
    }
};