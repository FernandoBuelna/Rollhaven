const productoService = {
  obtenerProductos: async () => {
    return await productoRepository.obtenerTodos();
  },

  obtenerProductosActivos: async () => {
    const productos = await productoRepository.obtenerTodos();
    return productos.filter((producto) => producto.disponibilidad !== "INACTIVO");
  },

  obtenerProducto: async (id) => {
    const producto = await productoRepository.obtenerPorId(id);

    if (!producto) {
      throw new Error("Producto no encontrado");
    }

    return producto;
  },

  agregarProducto: async (producto) => {
    if (!producto.nombre || producto.precio === undefined || producto.precio === null || Number(producto.precio) < 0) {
      throw new Error("Los datos del producto no son válidos");
    }

    return await productoRepository.agregar(producto);
  },

  actualizarProducto: async (producto) => {
    if (!producto.nombre || producto.precio === undefined || producto.precio === null || Number(producto.precio) < 0) {
      throw new Error("Los datos del producto no son válidos");
    }

    const actualizado = await productoRepository.actualizar(producto);

    if (!actualizado) {
      throw new Error("No se pudo actualizar el producto");
    }

    return true;
  },

  eliminarProducto: async (id) => {
    const eliminado = await productoRepository.eliminar(id);

    if (!eliminado) {
      throw new Error("No se encontró el producto");
    }

    return true;
  },

  buscarProductos: async (termino) => {
    const productos = await productoRepository.obtenerTodos();

    return productos.filter((producto) =>
      producto.nombre.toLowerCase().includes(termino.toLowerCase()),
    );
  },
};
