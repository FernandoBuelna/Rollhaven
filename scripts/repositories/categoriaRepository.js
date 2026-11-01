const categoriaRepository = {
    obtenerTodas: async () => {
        return JSON.parse(localStorage.getItem("rollhaven_categorias")) || [];
    },

    obtenerPorId: async (id) => {
        const categorias = JSON.parse(localStorage.getItem("rollhaven_categorias")) || [];
        return categorias.find(categoria => categoria.id === Number(id));
    },

    guardarTodas: async (categorias) => {
        localStorage.setItem("rollhaven_categorias", JSON.stringify(categorias));
    },

    agregar: async (categoria) => {
        const categorias = JSON.parse(localStorage.getItem("rollhaven_categorias")) || [];

        categoria.id = categorias.length > 0
            ? Math.max(...categorias.map(c => c.id)) + 1
            : 1;

        categorias.push(categoria);

        localStorage.setItem("rollhaven_categorias", JSON.stringify(categorias));

        return categoria;
    },

    actualizar: async (categoriaActualizada) => {
        const categorias = JSON.parse(localStorage.getItem("rollhaven_categorias")) || [];

        const indice = categorias.findIndex(
            categoria => categoria.id === Number(categoriaActualizada.id)
        );

        if (indice === -1) return false;

        categorias[indice] = categoriaActualizada;

        localStorage.setItem("rollhaven_categorias", JSON.stringify(categorias));

        return true;
    },

    eliminar: async (id) => {
        const categorias = JSON.parse(localStorage.getItem("rollhaven_categorias")) || [];

        const actualizadas = categorias.filter(
            categoria => categoria.id !== Number(id)
        );

        localStorage.setItem("rollhaven_categorias", JSON.stringify(actualizadas));

        return categorias.length !== actualizadas.length;
    }
};