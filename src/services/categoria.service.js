import * as categoriaRepository from "../repositories/categoria.repository.js";

function errorApi(mensaje, status = 400) {
    return Object.assign(new Error(mensaje), { status });
}

function validarId(id) {
    if (!Number.isInteger(id) || id <= 0) {
        throw errorApi("El ID de la categoría no es válido.");
    }
}

function validarObjeto(datos) {
    if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
        throw errorApi("Debes enviar los datos de la categoría.");
    }
}

function validarNombre(valor) {
    if (typeof valor !== "string" || !valor.trim()) {
        throw errorApi("El nombre es obligatorio.");
    }

    const nombre = valor.trim();

    if (nombre.length > 100) {
        throw errorApi("El nombre no puede superar 100 caracteres.");
    }

    return nombre;
}

function validarDescripcion(valor) {
    if (valor == null || valor === "") {
        return null;
    }

    if (typeof valor !== "string") {
        throw errorApi("La descripción debe ser texto.");
    }

    const descripcion = valor.trim();

    if (descripcion.length > 500) {
        throw errorApi("La descripción no puede superar 500 caracteres.");
    }

    return descripcion || null;
}

function validarActivo(valor) {
    if (valor === true || valor === 1) return 1;
    if (valor === false || valor === 0) return 0;

    throw errorApi("El campo activo debe ser verdadero o falso.");
}

function traducirErrorUnico(error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
        return errorApi("Ya existe una categoría con ese nombre.", 409);
    }

    return error;
}

export function obtenerCategorias() {
    return categoriaRepository.obtenerTodas();
}

export function obtenerCategoria(id) {
    validarId(id);

    const categoria = categoriaRepository.obtenerPorId(id);

    if (!categoria) {
        throw errorApi("Categoría no encontrada.", 404);
    }

    return categoria;
}

export function crearCategoria(datos) {
    validarObjeto(datos);

    const nombre = validarNombre(datos.nombre);
    const descripcion = validarDescripcion(datos.descripcion);

    try {
        return categoriaRepository.crear({ nombre, descripcion });
    } catch (error) {
        throw traducirErrorUnico(error);
    }
}

export function actualizarCategoria(id, datos) {
    validarId(id);
    validarObjeto(datos);

    const actual = categoriaRepository.obtenerPorId(id);

    if (!actual) {
        throw errorApi("Categoría no encontrada.", 404);
    }

    const nombre = datos.nombre === undefined
        ? actual.nombre
        : validarNombre(datos.nombre);

    const descripcion = datos.descripcion === undefined
        ? actual.descripcion
        : validarDescripcion(datos.descripcion);

    const activo = datos.activo === undefined
        ? actual.activo
        : validarActivo(datos.activo);

    try {
        const categoria = categoriaRepository.actualizar(id, {
            nombre,
            descripcion,
            activo
        });

        if (!categoria) {
            throw errorApi("Categoría no encontrada.", 404);
        }

        return categoria;
    } catch (error) {
        throw traducirErrorUnico(error);
    }
}

export function eliminarCategoria(id) {
    validarId(id);

    try {
        const eliminada = categoriaRepository.eliminar(id);

        if (!eliminada) {
            throw errorApi("Categoría no encontrada.", 404);
        }

        return { mensaje: "Categoría eliminada correctamente." };
    } catch (error) {
        if (error.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
            throw errorApi(
                "No puedes eliminar una categoría que tiene productos asociados.",
                409
            );
        }

        throw error;
    }
}