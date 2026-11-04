const categoriaService = {
    obtenerCategorias: async () => {
        return await categoriaRepository.obtenerTodas();
    },

    obtenerCategoria: async (id) => {
        const categoria = await categoriaRepository.obtenerPorId(id);

        if (!categoria) {
            throw new Error("Categoría no encontrada");
        }

        return categoria;
    },

    agregarCategoria: async (categoria) => {
        const categorias = await categoriaRepository.obtenerTodas();

        if (!categoria.nombre || categoria.nombre.trim() === "") {
            throw new Error("El nombre de la categoría es obligatorio");
        }

        const existe = categorias.some(c =>
            c.nombre.toLowerCase() === categoria.nombre.trim().toLowerCase()
        );

        if (existe) {
            throw new Error("La categoría ya existe");
        }

        categoria.nombre = categoria.nombre.trim();

        return await categoriaRepository.agregar(categoria);
    },

    actualizarCategoria: async (categoria) => {
        const categorias = await categoriaRepository.obtenerTodas();

        if (!categoria.nombre || categoria.nombre.trim() === "") {
            throw new Error("El nombre de la categoría es obligatorio");
        }

        const categoriaAnterior = categorias.find(
            c => c.id === Number(categoria.id)
        );

        if (!categoriaAnterior) {
            throw new Error("Categoría no encontrada");
        }

        const nombreNuevo = categoria.nombre.trim();

        const existe = categorias.some(c =>
            c.id !== Number(categoria.id) &&
            c.nombre.toLowerCase() === nombreNuevo.toLowerCase()
        );

        if (existe) {
            throw new Error("Ya existe otra categoría con ese nombre");
        }

        const nombreAnterior = categoriaAnterior.nombre;

        const actualizado = await categoriaRepository.actualizar({
            ...categoria,
            nombre: nombreNuevo
        });

        if (!actualizado) {
            throw new Error("No se pudo actualizar la categoría");
        }

        if (nombreAnterior !== nombreNuevo) {
            const productos = await productoRepository.obtenerTodos();

            const productosActualizados = productos.map(producto => {
                if (producto.categoria === nombreAnterior) {
                    return {
                        ...producto,
                        categoria: nombreNuevo
                    };
                }

                return producto;
            });

            await productoRepository.guardarTodos(productosActualizados);
        }

        return true;
    },

    eliminarCategoria: async (id) => {
        const productos = await productoRepository.obtenerTodos();

        const categoria = await categoriaRepository.obtenerPorId(id);

        if (!categoria) {
            throw new Error("No se encontró la categoría");
        }

        const tieneProductos = productos.some(
            producto => producto.categoria === categoria.nombre
        );

        if (tieneProductos) {
            throw new Error(
                "No puedes eliminar esta categoría porque tiene productos asociados"
            );
        }

        await categoriaRepository.eliminar(id);

        return true;
    }
};