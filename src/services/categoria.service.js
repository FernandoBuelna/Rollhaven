
import * as categoriaRepository from "../repositories/categoria.repository.js";

export function obtenerCategorias() {
    return categoriaRepository.obtenerTodas();
}

export function obtenerCategoria(id) {
    const categoria = categoriaRepository.obtenerPorId(id);

    if (!categoria) {
        throw Object.assign(new Error("Categoría no encontrada."), {
            status: 404
        });
    }

    return categoria;
}

export function crearCategoria(datos) {
    const nombre = datos.nombre?.trim();
    const descripcion = datos.descripcion?.trim() || null;

    if (!nombre) {
        throw Object.assign(new Error("El nombre es obligatorio."), {
            status: 400
        });
    }

    if (nombre.length > 100) {
        throw Object.assign(new Error("El nombre no puede superar 100 caracteres."), {
            status: 400
        });
    }

    return categoriaRepository.crear({ nombre, descripcion });
}

export function actualizarCategoria(id, datos) {
    const nombre = datos.nombre?.trim();
    const descripcion = datos.descripcion?.trim() || null;

    if (!nombre) {
        throw Object.assign(new Error("El nombre es obligatorio."), {
            status: 400
        });
    }

    if (nombre.length > 100) {
        throw Object.assign(new Error("El nombre no puede superar 100 caracteres."), {
            status: 400
        });
    }

    const activo = datos.activo === undefined
        ? 1
        : datos.activo ? 1 : 0;

    const categoria = categoriaRepository.actualizar(id, {
        nombre,
        descripcion,
        activo
    });

    if (!categoria) {
        throw Object.assign(new Error("Categoría no encontrada."), {
            status: 404
        });
    }

    return categoria;
}

export function eliminarCategoria(id) {
    try {
        const eliminada = categoriaRepository.eliminar(id);

        if (!eliminada) {
            throw Object.assign(new Error("Categoría no encontrada."), {
                status: 404
            });
        }

        return { mensaje: "Categoría eliminada correctamente." };

    } catch (error) {
        if (error.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
            throw Object.assign(
                new Error("No puedes eliminar una categoría que tiene productos asociados."),
                { status: 409 }
            );
        }

        throw error;
    }
}
