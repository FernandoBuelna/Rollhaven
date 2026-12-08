import * as productoRepository from "../repositories/producto.repository.js";
import db from "../config/database.js";

function errorApi(mensaje, status = 400) {
    return Object.assign(new Error(mensaje), { status });
}

function validarId(id) {
    if (!Number.isInteger(id) || id <= 0) {
        throw errorApi("El ID del producto no es válido.");
    }
}

function validarObjeto(datos) {
    if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
        throw errorApi("Debes enviar los datos del producto.");
    }
}

// Convierte números o textos numéricos; cualquier otra cosa da NaN.
function aNumero(valor) {
    if (typeof valor === "number") return valor;

    if (typeof valor === "string" && valor.trim() !== "") {
        return Number(valor);
    }

    return NaN;
}

function numeroOpcional(valor) {
    if (valor == null || valor === "") return null;

    return aNumero(valor);
}

function validarDatos(datos, incluirImagenes = true) {
    validarObjeto(datos);

    const nombre = typeof datos.nombre === "string"
        ? datos.nombre.trim()
        : "";

    if (!nombre) {
        throw errorApi("El nombre del producto es obligatorio.");
    }

    if (nombre.length > 150) {
        throw errorApi("El nombre no puede superar 150 caracteres.");
    }

    let descripcion = null;

    if (datos.descripcion != null && datos.descripcion !== "") {
        if (typeof datos.descripcion !== "string") {
            throw errorApi("La descripción debe ser texto.");
        }

        descripcion = datos.descripcion.trim() || null;

        if (descripcion && descripcion.length > 1000) {
            throw errorApi("La descripción no puede superar 1000 caracteres.");
        }
    }

    const precio = aNumero(datos.precio);
    const stock = datos.stock === undefined ? 0 : aNumero(datos.stock);
    const edadMinima = datos.edad_minima === undefined ? 0 : aNumero(datos.edad_minima);
    const idCategoria = aNumero(datos.id_categoria);

    if (!Number.isFinite(precio) || precio < 0) {
        throw errorApi("El precio debe ser un número mayor o igual a cero.");
    }

    if (!Number.isInteger(stock) || stock < 0) {
        throw errorApi("El stock debe ser un entero mayor o igual a cero.");
    }

    if (!Number.isInteger(edadMinima) || edadMinima < 0) {
        throw errorApi("La edad mínima debe ser un entero mayor o igual a cero.");
    }

    if (!Number.isInteger(idCategoria) || idCategoria <= 0) {
        throw errorApi("Debes seleccionar una categoría válida.");
    }

    const categoria = db.prepare(`
        SELECT id_categoria
        FROM categoria
        WHERE id_categoria = ? AND activo = 1
    `).get(idCategoria);

    if (!categoria) {
        throw errorApi("La categoría no existe o está inactiva.");
    }

    const jugadoresMin = numeroOpcional(datos.jugadores_min);
    const jugadoresMax = numeroOpcional(datos.jugadores_max);
    const duracion = numeroOpcional(datos.duracion_minutos);

    if (
        jugadoresMin !== null &&
        (!Number.isInteger(jugadoresMin) || jugadoresMin <= 0)
    ) {
        throw errorApi("El mínimo de jugadores debe ser un entero positivo.");
    }

    if (
        jugadoresMax !== null &&
        (!Number.isInteger(jugadoresMax) || jugadoresMax <= 0)
    ) {
        throw errorApi("El máximo de jugadores debe ser un entero positivo.");
    }

    if (
        jugadoresMin !== null &&
        jugadoresMax !== null &&
        jugadoresMax < jugadoresMin
    ) {
        throw errorApi("El máximo de jugadores no puede ser menor al mínimo.");
    }

    if (
        duracion !== null &&
        (!Number.isInteger(duracion) || duracion <= 0)
    ) {
        throw errorApi("La duración debe ser un entero positivo.");
    }

    const disponibilidad = datos.disponibilidad ?? "ACTIVO";

    if (!["ACTIVO", "INACTIVO"].includes(disponibilidad)) {
        throw errorApi("La disponibilidad debe ser ACTIVO o INACTIVO.");
    }

    const producto = {
        nombre,
        descripcion,
        precio,
        stock,
        edad_minima: edadMinima,
        jugadores_min: jugadoresMin,
        jugadores_max: jugadoresMax,
        duracion_minutos: duracion,
        id_categoria: idCategoria,
        disponibilidad
    };

    if (incluirImagenes || datos.imagenes !== undefined) {
        const imagenes = datos.imagenes ?? [];

        if (!Array.isArray(imagenes)) {
            throw errorApi("Las imágenes deben enviarse como un arreglo.");
        }

        let principales = 0;

        producto.imagenes = imagenes.map((imagen, index) => {
            const url = typeof imagen?.url_imagen === "string"
                ? imagen.url_imagen.trim()
                : "";

            if (!url) {
                throw errorApi("Cada imagen debe tener una URL válida.");
            }

            const esPrincipal = imagen.es_principal ? 1 : 0;

            principales += esPrincipal;

            if (principales > 1) {
                throw errorApi("Solo puede existir una imagen principal.");
            }

            const orden = imagen.orden === undefined
                ? index
                : aNumero(imagen.orden);

            if (!Number.isInteger(orden) || orden < 0) {
                throw errorApi("El orden de las imágenes debe ser un entero no negativo.");
            }

            return {
                url_imagen: url,
                es_principal: esPrincipal,
                orden
            };
        });
    }

    return producto;
}

export function obtenerProductos() {
    return productoRepository.obtenerTodos();
}

export function obtenerProducto(id) {
    validarId(id);

    const producto = productoRepository.obtenerPorId(id);

    if (!producto) {
        throw errorApi("Producto no encontrado.", 404);
    }

    return producto;
}

export function crearProducto(datos) {
    const producto = validarDatos(datos);

    return productoRepository.crear(producto);
}

export function actualizarProducto(id, datos) {
    validarId(id);
    validarObjeto(datos);

    const actual = productoRepository.obtenerPorId(id);

    if (!actual) {
        throw errorApi("Producto no encontrado.", 404);
    }

    const datosCompletos = {
        ...actual,
        ...datos
    };

    // Mantener las imágenes existentes si no se enviaron.
    if (datos.imagenes === undefined) {
        delete datosCompletos.imagenes;
    }

    const producto = validarDatos(datosCompletos, false);

    const actualizado = productoRepository.actualizar(id, producto);

    if (!actualizado) {
        throw errorApi("Producto no encontrado.", 404);
    }

    return actualizado;
}

export function eliminarProducto(id) {
    validarId(id);

    try {
        const eliminado = productoRepository.eliminar(id);

        if (!eliminado) {
            throw errorApi("Producto no encontrado.", 404);
        }

        return {
            mensaje: "Producto eliminado correctamente."
        };
    } catch (error) {
        if (error.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
            throw errorApi(
                "No puedes eliminar este producto porque está asociado a carritos, pedidos o reseñas.",
                409
            );
        }

        throw error;
    }
}