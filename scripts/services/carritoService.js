
const carritoService = {
    obtenerCarrito: async () => {
        const carrito = await carritoRepository.obtenerCarrito();

        return carrito.productos.map(item => ({
            ...item,
            id: item.id_producto,
            cantidad: item.cantidad,
            subtotal: Number(item.subtotal)
        }));
    },

    agregarProducto: async (idProducto, cantidad = 1) => {
        if (!Number.isInteger(cantidad) || cantidad <= 0) {
            throw new Error("La cantidad no es válida");
        }

        return await carritoRepository.agregarProducto(
            idProducto,
            cantidad
        );
    },

    actualizarCantidad: async (idProducto, cantidad) => {
        if (!Number.isInteger(cantidad) || cantidad < 0) {
            throw new Error("La cantidad no es válida");
        }

        return await carritoRepository.actualizarCantidad(
            idProducto,
            cantidad
        );
    },

    eliminarProducto: async (idProducto) => {
        return await carritoRepository.eliminarProducto(idProducto);
    },

    vaciarCarrito: async () => {
        return await carritoRepository.vaciarCarrito();
    },

    calcularTotal: async () => {
        const carrito = await carritoRepository.obtenerCarrito();
        return Number(carrito.total);
    }
};
