const direccionService = {
    obtenerDirecciones: async (idUsuario) => {
        return await direccionRepository.obtenerPorUsuario(idUsuario);
    },

    obtenerDireccion: async (id) => {
        const direccion = await direccionRepository.obtenerPorId(id);

        if (!direccion) {
            throw new Error("Dirección no encontrada");
        }

        return direccion;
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

        direccion.id_usuario = sesion.id;

        return await direccionRepository.agregar(direccion);
    },

    actualizarDireccion: async (direccion) => {
        const sesion = await usuarioService.obtenerSesion();

        if (!sesion) {
            throw new Error("Debes iniciar sesión");
        }

        const existente = await direccionRepository.obtenerPorId(direccion.id);

        if (!existente || existente.id_usuario !== sesion.id) {
            throw new Error("No puedes modificar esta dirección");
        }

        direccion.id_usuario = sesion.id;

        const actualizado = await direccionRepository.actualizar(direccion);

        if (!actualizado) {
            throw new Error("No se pudo actualizar la dirección");
        }

        return true;
    },

    eliminarDireccion: async (id) => {
        const sesion = await usuarioService.obtenerSesion();

        if (!sesion) {
            throw new Error("Debes iniciar sesión");
        }

        const existente = await direccionRepository.obtenerPorId(id);

        if (!existente || existente.id_usuario !== sesion.id) {
            throw new Error("No puedes eliminar esta dirección");
        }

        return await direccionRepository.eliminar(id);
    }
};