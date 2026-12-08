const categoriaService = {
    obtenerCategorias: async () => {
        return await categoriaRepository.obtenerTodas();
    },

    obtenerCategoria: async (id) => {
        return await categoriaRepository.obtenerPorId(id);
    },

    agregarCategoria: async (categoria) => {
        if (!categoria.nombre || categoria.nombre.trim() === "") {
            throw new Error("El nombre de la categoría es obligatorio");
        }

        return await categoriaRepository.agregar({
            ...categoria,
            nombre: categoria.nombre.trim()
        });
    },

    actualizarCategoria: async (categoria) => {
        if (!categoria.nombre || categoria.nombre.trim() === "") {
            throw new Error("El nombre de la categoría es obligatorio");
        }

        return await categoriaRepository.actualizar({
            ...categoria,
            nombre: categoria.nombre.trim()
        });
    },

    eliminarCategoria: async (id) => {
        return await categoriaRepository.eliminar(id);
    }
};