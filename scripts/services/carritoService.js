const carritoService = {
  obtenerCarrito: async () => {
    const carrito = await carritoRepository.obtenerCarrito();
    const productos = await productoRepository.obtenerTodos();

    return carrito
      .map((item) => {
        const producto = productos.find((p) => p.id === item.id);

        if (!producto) return null;

        return {
          ...producto,
          cantidad: item.cantidad,
          subtotal: producto.precio * item.cantidad,
        };
      })
      .filter((item) => item !== null);
  },

  agregarProducto: async (idProducto, cantidad = 1) => {
    const producto = await productoRepository.obtenerPorId(idProducto);

    if (!producto || producto.activo === false) {
      throw new Error("El producto no está disponible");
    }

    if (cantidad <= 0 || !Number.isInteger(cantidad)) {
      throw new Error("La cantidad no es válida");
    }

    const carrito = await carritoRepository.obtenerCarrito();
    const existente = carrito.find((item) => item.id === Number(idProducto));
    const cantidadTotal = (existente ? existente.cantidad : 0) + cantidad;

    if (cantidadTotal > producto.stock) {
      throw new Error("No hay suficientes existencias");
    }

    return await carritoRepository.agregarProducto(idProducto, cantidad);
  },

  actualizarCantidad: async (idProducto, cantidad) => {
    const producto = await productoRepository.obtenerPorId(idProducto);

    if (!producto) {
      throw new Error("Producto no encontrado");
    }

    if (!Number.isInteger(cantidad) || cantidad < 0) {
      throw new Error("La cantidad no es válida");
    }

    if (cantidad > producto.stock) {
      throw new Error("No hay suficientes existencias");
    }

    return await carritoRepository.actualizarCantidad(idProducto, cantidad);
  },

  eliminarProducto: async (idProducto) => {
    return await carritoRepository.eliminarProducto(idProducto);
  },

  vaciarCarrito: async () => {
    return await carritoRepository.vaciarCarrito();
  },

  calcularTotal: async () => {
    const carrito = await carritoService.obtenerCarrito();

    return carrito.reduce((total, producto) => total + producto.subtotal, 0);
  },
};
