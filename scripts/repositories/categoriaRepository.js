
const categoriaRepository = {
    normalizar(categoria) {
        return {
            ...categoria,
            id: Number(categoria.id_categoria),
            activo: Boolean(categoria.activo)
        };
    },

    obtenerTodas: async () => {
        const categorias = await api.get("/categorias");

        return categorias.map(categoria =>
            categoriaRepository.normalizar(categoria)
        );
    },

    obtenerPorId: async (id) => {
        const categoria = await api.get(`/categorias/${Number(id)}`);

        return categoriaRepository.normalizar(categoria);
    },

    guardarTodas: async (categorias) => {
        for (const categoria of categorias) {
            await categoriaRepository.actualizar(categoria);
        }
    },

    agregar: async (categoria) => {
        const respuesta = await api.post("/categorias", categoria);

        return categoriaRepository.normalizar(respuesta.categoria);
    },

    actualizar: async (categoria) => {
        const id = Number(categoria.id ?? categoria.id_categoria);

        const respuesta = await api.put(`/categorias/${id}`, {
            nombre: categoria.nombre,
            descripcion: categoria.descripcion || "",
            activo: categoria.activo
        });

        return respuesta.categoria
            ? categoriaRepository.normalizar(respuesta.categoria)
            : true;
    },

    eliminar: async (id) => {
        await api.delete(`/categorias/${Number(id)}`);
        return true;
    }
};
