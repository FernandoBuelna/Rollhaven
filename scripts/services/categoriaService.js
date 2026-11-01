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

        const existe = categorias.some(c =>
            c.id !== Number(categoria.id) &&
            c.nombre.toLowerCase() === categoria.nombre.trim().toLowerCase()
        );

        if (existe) {
            throw new Error("Ya existe otra categoría con ese nombre");
        }

        categoria.nombre = categoria.nombre.trim();

        const actualizado = await categoriaRepository.actualizar(categoria);

        if (!actualizado) {
            throw new Error("No se pudo actualizar la categoría");
        }

        return true;
    },

    eliminarCategoria: async (id) => {
        const eliminada = await categoriaRepository.eliminar(id);

        if (!eliminada) {
            throw new Error("No se encontró la categoría");
        }

        return true;
    }
};