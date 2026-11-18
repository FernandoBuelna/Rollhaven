
const direccionService = {
    normalizarDireccion: (direccion) => ({
        ...direccion,
        id: Number(direccion.id ?? direccion.id_direccion),
        id_usuario: Number(direccion.id_usuario)
    }),

    obtenerDirecciones: async () => {
        const direcciones = await direccionRepository.obtenerPorUsuario();

        return direcciones.map(direccion =>
            direccionService.normalizarDireccion(direccion)
        );
    },

    obtenerDireccion: async (id) => {
        const direccion = await direccionRepository.obtenerPorId(id);

        if (!direccion) {
            throw new Error("Dirección no encontrada");
        }

        return direccionService.normalizarDireccion(direccion);
    },

    agregarDireccion: async (direccion) => {
        const campos = [
            "nombre_receptor",
            "telefono",
            "calle",
            "numero",
            "colonia",
            "ciudad",
            "estado",
            "codigo_postal"
        ];

        const incompleto = campos.some(campo =>
            !direccion[campo] || direccion[campo].trim() === ""
        );

        if (incompleto) {
            throw new Error("Completa todos los campos obligatorios");
        }

        const sesion = await usuarioService.obtenerSesion();

        if (!sesion) {
            throw new Error("Debes iniciar sesión");
        }

        const respuesta = await direccionRepository.agregar(direccion);

        return direccionService.normalizarDireccion(
            respuesta.direccion || respuesta
        );
    },

    actualizarDireccion: async (direccion) => {
        const respuesta = await direccionRepository.actualizar(direccion);

        return respuesta;
    },

    eliminarDireccion: async (id) => {
        return await direccionRepository.eliminar(id);
    }
};
