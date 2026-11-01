const inventarioService = {
    verificarExistencias: async (detalles) => {
        for (const item of detalles) {
            const producto = await productoRepository.obtenerPorId(item.id_producto);

            if (!producto || producto.activo === false) {
                throw new Error("Uno de los productos no está disponible");
            }

            if (item.cantidad <= 0 || item.cantidad > producto.stock) {
                throw new Error(`Existencias insuficientes para ${producto.nombre}`);
            }
        }

        return true;
    },

    descontarExistencias: async (detalles) => {
        await inventarioService.verificarExistencias(detalles);

        const productos = await productoRepository.obtenerTodos();

        const actualizados = productos.map(producto => {
            const item = detalles.find(
                detalle => detalle.id_producto === producto.id
            );

            if (!item) return producto;

            return {
                ...producto,
                stock: producto.stock - item.cantidad
            };
        });

        await productoRepository.guardarTodos(actualizados);

        return true;
    },

    restaurarExistencias: async (detalles) => {
        const productos = await productoRepository.obtenerTodos();

        const actualizados = productos.map(producto => {
            const item = detalles.find(
                detalle => detalle.id_producto === producto.id
            );

            if (!item) return producto;

            return {
                ...producto,
                stock: producto.stock + item.cantidad
            };
        });

        await productoRepository.guardarTodos(actualizados);

        return true;
    }
};