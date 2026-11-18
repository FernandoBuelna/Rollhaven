
const carritoRepository = {
    obtenerCarrito: async () => {
        return await api.get("/carrito");
    },

    agregarProducto: async (idProducto, cantidad = 1) => {
        return await api.post("/carrito/items", {
            id_producto: Number(idProducto),
            cantidad: Number(cantidad)
        });
    },

    actualizarCantidad: async (idProducto, cantidad) => {
        return await api.put(`/carrito/items/${Number(idProducto)}`, {
            cantidad: Number(cantidad)
        });
    },

    eliminarProducto: async (idProducto) => {
        return await api.delete(`/carrito/items/${Number(idProducto)}`);
    },

    vaciarCarrito: async () => {
        return await api.delete("/carrito");
    }
};
