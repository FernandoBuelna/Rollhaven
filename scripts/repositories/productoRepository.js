
const productoRepository = {
    // Adaptar el formato de SQLite al que utiliza el frontend.
    normalizar(producto) {
        const imagenes = producto.imagenes || [];

        const imagenPrincipal =
            imagenes.find(imagen => imagen.es_principal === 1) ||
            imagenes[0];

        return {
            ...producto,
            id: producto.id_producto,
            categoria: producto.nombre_categoria,
            edadMinima: producto.edad_minima,
            jugadoresMin: producto.jugadores_min,
            jugadoresMax: producto.jugadores_max,
            duracionMinutos: producto.duracion_minutos,
            imagen: imagenPrincipal?.url_imagen || "",
            activo: producto.disponibilidad === "ACTIVO"
        };
    },

    // Convertir el formato del frontend al del backend.
    async prepararDatos(producto) {
        const categorias = await api.get("/categorias");

        const categoria = categorias.find(
            c => c.nombre === producto.categoria
        );

        if (!categoria) {
            throw new Error("La categoría seleccionada no existe.");
        }

        const datos = {
            nombre: producto.nombre.trim(),
            descripcion: producto.descripcion || "",
            precio: Number(producto.precio),
            stock: Number(producto.stock),
            edad_minima: Number(producto.edadMinima ?? 0),
            jugadores_min: producto.jugadoresMin || null,
            jugadores_max: producto.jugadoresMax || null,
            duracion_minutos: producto.duracionMinutos || null,
            id_categoria: categoria.id_categoria,
            disponibilidad: producto.disponibilidad || "ACTIVO"
        };

        if (producto.imagen !== undefined) {
            datos.imagenes = producto.imagen.trim()
                ? [{
                    url_imagen: producto.imagen.trim(),
                    es_principal: 1,
                    orden: 0
                }]
                : [];
        }

        return datos;
    },

    obtenerTodos: async () => {
        const productos = await api.get("/productos");

        return productos.map(producto =>
            productoRepository.normalizar(producto)
        );
    },

    obtenerPorId: async (id) => {
        const producto = await api.get(`/productos/${id}`);

        return productoRepository.normalizar(producto);
    },

    guardarTodos: async (productos) => {
        for (const producto of productos) {
            await productoRepository.actualizar(producto);
        }
    },

    agregar: async (producto) => {
        const datos = await productoRepository.prepararDatos(producto);

        const respuesta = await api.post("/productos", datos);

        return productoRepository.normalizar(respuesta);
    },

    actualizar: async (productoActualizado) => {
        const id = productoActualizado.id ?? productoActualizado.id_producto;

        const datos = await productoRepository.prepararDatos(
            productoActualizado
        );

        // Si no se modificó la imagen, no reemplazamos la galería.
        if (productoActualizado.imagen === undefined) {
            delete datos.imagenes;
        }

        await api.put(`/productos/${id}`, datos);

        return true;
    },

    eliminar: async (id) => {
        await api.delete(`/productos/${id}`);

        return true;
    }
};
