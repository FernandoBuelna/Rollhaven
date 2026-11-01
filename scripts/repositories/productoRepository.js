const productoRepository = {
    obtenerTodos: async () => {
        return JSON.parse(localStorage.getItem("rollhaven_productos")) || [];
    },

    obtenerPorId: async (id) => {
        const productos = JSON.parse(localStorage.getItem("rollhaven_productos")) || [];
        return productos.find(producto => producto.id === Number(id));
    },

    guardarTodos: async (productos) => {
        localStorage.setItem("rollhaven_productos", JSON.stringify(productos));
    },

    agregar: async (producto) => {
        const productos = JSON.parse(localStorage.getItem("rollhaven_productos")) || [];

        producto.id = productos.length > 0
            ? Math.max(...productos.map(p => p.id)) + 1
            : 1;

        productos.push(producto);

        localStorage.setItem("rollhaven_productos", JSON.stringify(productos));

        return producto;
    },

    actualizar: async (productoActualizado) => {
        const productos = JSON.parse(localStorage.getItem("rollhaven_productos")) || [];

        const indice = productos.findIndex(
            producto => producto.id === Number(productoActualizado.id)
        );

        if (indice === -1) return false;

        productos[indice] = productoActualizado;

        localStorage.setItem("rollhaven_productos", JSON.stringify(productos));

        return true;
    },

    eliminar: async (id) => {
        const productos = JSON.parse(localStorage.getItem("rollhaven_productos")) || [];

        const productosActualizados = productos.filter(
            producto => producto.id !== Number(id)
        );

        localStorage.setItem("rollhaven_productos", JSON.stringify(productosActualizados));

        return productos.length !== productosActualizados.length;
    }
};