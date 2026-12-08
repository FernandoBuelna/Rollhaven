const categoriaRepository = {
    // Adaptar el formato de SQLite al que utiliza el frontend.
    normalizar(categoria) {
        return {
            ...categoria,
            id: categoria.id_categoria,
            activo: categoria.activo === 1
        };
    },

    obtenerTodas: async () => {
        const categorias = await api.get("/categorias");
        return categorias.map(categoria => categoriaRepository.normalizar(categoria));
    },

    obtenerPorId: async (id) => {
        const categoria = await api.get(`/categorias/${Number(id)}`);
        return categoriaRepository.normalizar(categoria);
    },

    agregar: async (categoria) => {
        const respuesta = await api.post("/categorias", {
            nombre: categoria.nombre,
            descripcion: categoria.descripcion || ""
        });

        return categoriaRepository.normalizar(respuesta.categoria || respuesta);
    },

    actualizar: async (categoria) => {
        await api.put(`/categorias/${Number(categoria.id)}`, {
            nombre: categoria.nombre,
            descripcion: categoria.descripcion || ""
        });

        return true;
    },

    eliminar: async (id) => {
        await api.delete(`/categorias/${Number(id)}`);
        return true;
    }
};