const pedidoService = {
  crearPedido: async (
    idDireccion,
    costoEnvio = 0,
    metodoPago = "SIMULADO",
  ) => {
    const sesion = await usuarioService.obtenerSesion();

    if (!sesion) {
      throw new Error("Debes iniciar sesión para comprar");
    }

    const carrito = await carritoService.obtenerCarrito();

    if (carrito.length === 0) {
      throw new Error("El carrito está vacío");
    }

    const direcciones = await direccionService.obtenerDirecciones(sesion.id);

    const direccion = direcciones.find((d) => d.id === Number(idDireccion));

    if (!direccion) {
      throw new Error("Selecciona una dirección válida");
    }

    if (costoEnvio < 0) {
      throw new Error("El costo de envío no es válido");
    }

    const detalles = carrito.map((item) => ({
      id_producto: item.id,
      nombre: item.nombre,
      imagen: item.imagen,
      cantidad: item.cantidad,
      precio_unitario: item.precio,
      subtotal: item.precio * item.cantidad,
    }));

    await inventarioService.verificarExistencias(detalles);

    const subtotal = detalles.reduce((total, item) => total + item.subtotal, 0);

    const pedido = {
      id_usuario: sesion.id,
      estado: "PENDIENTE",
      subtotal,
      costo_envio: costoEnvio,
      total: subtotal + costoEnvio,
      detalles,
      direccion: { ...direccion },
      pago: {
        metodo: metodoPago,
        estado: "PENDIENTE",
        monto: subtotal + costoEnvio,
      },
    };

    await inventarioService.descontarExistencias(detalles);

    try {
      const nuevoPedido = await pedidoRepository.agregar(pedido);

      await carritoService.vaciarCarrito();

      return nuevoPedido;
    } catch (error) {
      await inventarioService.restaurarExistencias(detalles);
      throw error;
    }
  },

  obtenerPedidos: async () => {
    return await pedidoRepository.obtenerTodos();
  },

  obtenerPedido: async (id) => {
    const pedido = await pedidoRepository.obtenerPorId(id);

    if (!pedido) {
      throw new Error("Pedido no encontrado");
    }

    return pedido;
  },

  obtenerPedidosUsuario: async (idUsuario) => {
    return await pedidoRepository.obtenerPorUsuario(idUsuario);
  },

  actualizarEstado: async (id, nuevoEstado) => {
    const estados = [
      "PENDIENTE",
      "PROCESANDO",
      "ENVIADO",
      "ENTREGADO",
      "CANCELADO",
    ];

    if (!estados.includes(nuevoEstado)) {
      throw new Error("El estado del pedido no es válido");
    }

    const pedido = await pedidoRepository.obtenerPorId(id);

    if (!pedido) {
      throw new Error("Pedido no encontrado");
    }

    if (pedido.estado === "CANCELADO") {
      throw new Error("El pedido ya está cancelado");
    }

    if (nuevoEstado === "CANCELADO") {
      if (!["PENDIENTE", "PROCESANDO"].includes(pedido.estado)) {
        throw new Error(
          "No se puede cancelar un pedido enviado o entregado."
        );
      }

      await inventarioService.restaurarExistencias(pedido.detalles);
    }

    pedido.estado = nuevoEstado;

    const actualizado = await pedidoRepository.actualizar(pedido);

    if (!actualizado) {
      throw new Error("No se pudo actualizar el pedido");
    }

    return pedido;
  },
};
