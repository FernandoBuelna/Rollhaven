const carritoRepository = {
    obtenerCarrito: async () => {
        return JSON.parse(localStorage.getItem("rollhaven_carrito")) || [];
    },

    guardarCarrito: async (carrito) => {
        localStorage.setItem("rollhaven_carrito", JSON.stringify(carrito));
    },

    agregarProducto: async (idProducto, cantidad = 1) => {
        const carrito = await carritoRepository.obtenerCarrito();

        const existente = carrito.find(
            item => item.id === Number(idProducto)
        );

        if (existente) {
            existente.cantidad += cantidad;
        } else {
            carrito.push({
                id: Number(idProducto),
                cantidad: cantidad
            });
        }

        await carritoRepository.guardarCarrito(carrito);

        return carrito;
    },

    actualizarCantidad: async (idProducto, cantidad) => {
        const carrito = await carritoRepository.obtenerCarrito();

        const producto = carrito.find(
            item => item.id === Number(idProducto)
        );

        if (!producto) return false;

        if (cantidad <= 0) {
            return await carritoRepository.eliminarProducto(idProducto);
        }

        producto.cantidad = cantidad;

        await carritoRepository.guardarCarrito(carrito);

        return true;
    },

    eliminarProducto: async (idProducto) => {
        const carrito = await carritoRepository.obtenerCarrito();

        const actualizado = carrito.filter(
            item => item.id !== Number(idProducto)
        );

        await carritoRepository.guardarCarrito(actualizado);

        return carrito.length !== actualizado.length;
    },

    vaciarCarrito: async () => {
        await carritoRepository.guardarCarrito([]);
    }
};