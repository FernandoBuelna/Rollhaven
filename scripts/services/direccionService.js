
const direccionService = {
    normalizarDireccion: (direccion) => ({
        ...direccion,
        id: Number(direccion.id ?? direccion.id_direccion),
        id_usuario: Number(direccion.id_usuario),
        es_principal:
            direccion.es_principal === 1 ||
            direccion.es_principal === true
    }),

    obtenerDirecciones: async () => {
        const direcciones =
            await direccionRepository.obtenerPorUsuario();

        return direcciones.map(direccion =>
            direccionService.normalizarDireccion(direccion)
        );
    },

    obtenerDireccion: async (id) => {
        const respuesta =
            await direccionRepository.obtenerPorId(id);

        const direccion = respuesta.direccion || respuesta;

        if (!direccion) {
            throw new Error("Dirección no encontrada.");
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
            typeof direccion[campo] !== "string" ||
            direccion[campo].trim() === ""
        );

        if (incompleto) {
            throw new Error("Completa todos los campos obligatorios.");
        }

        const respuesta =
            await direccionRepository.agregar(direccion);

        return direccionService.normalizarDireccion(
            respuesta.direccion || respuesta
        );
    },

    actualizarDireccion: async (direccion) => {
        if (!direccion.id) {
            throw new Error("No se identificó la dirección.");
        }

        const { id, ...datos } = direccion;

        const respuesta =
            await direccionRepository.actualizar(id, datos);

        return direccionService.normalizarDireccion(
            respuesta.direccion || respuesta
        );
    },

    marcarPrincipal: async (id) => {
        const respuesta =
            await direccionRepository.marcarPrincipal(id);

        return direccionService.normalizarDireccion(
            respuesta.direccion || respuesta
        );
    },

    eliminarDireccion: async (id) => {
        return await direccionRepository.eliminar(id);
    }
};
