
const productoService = {
    obtenerProductos: async () => {
        return await productoRepository.obtenerTodos();
    },

    obtenerProductosActivos: async () => {
        const productos = await productoRepository.obtenerTodos();

        return productos.filter(
            producto => producto.disponibilidad === "ACTIVO"
        );
    },

    obtenerProducto: async (id) => {
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            throw new Error("El identificador del producto no es válido.");
        }

        return await productoRepository.obtenerPorId(id);
    },

    agregarProducto: async (producto) => {
        if (
            !producto.nombre ||
            producto.precio === undefined ||
            producto.precio === null ||
            Number(producto.precio) < 0
        ) {
            throw new Error("Los datos del producto no son válidos.");
        }

        return await productoRepository.agregar(producto);
    },

    actualizarProducto: async (producto) => {
        if (
            !producto.nombre ||
            producto.precio === undefined ||
            producto.precio === null ||
            Number(producto.precio) < 0
        ) {
            throw new Error("Los datos del producto no son válidos.");
        }

        await productoRepository.actualizar(producto);

        return true;
    },

    eliminarProducto: async (id) => {
        await productoRepository.eliminar(id);

        return true;
    },

    buscarProductos: async (termino) => {
        const productos = await productoRepository.obtenerTodos();

        const busqueda = termino.toLowerCase().trim();

        return productos.filter(producto =>
            producto.nombre.toLowerCase().includes(busqueda)
        );
    }
};
