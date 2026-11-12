
import * as direccionRepository from "../repositories/direccion.repository.js";

function errorApi(mensaje, status = 400) {
    const error = new Error(mensaje);
    error.status = status;
    return error;
}

function validarId(id) {
    const numero = Number(id);

    if (!Number.isInteger(numero) || numero <= 0) {
        throw errorApi("El ID de la dirección no es válido.");
    }

    return numero;
}

function validarDatos(datos, esActualizacion = false) {
    if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
        throw errorApi("Debes proporcionar los datos de la dirección.");
    }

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

    const resultado = {};

    for (const campo of campos) {
        const valor = datos[campo];

        if (typeof valor !== "string" || !valor.trim()) {
            throw errorApi(`El campo ${campo} es obligatorio.`);
        }

        resultado[campo] = valor.trim();
    }

    if (resultado.telefono.length > 20) {
        throw errorApi("El teléfono no puede superar los 20 caracteres.");
    }

    if (!/^\d{5}$/.test(resultado.codigo_postal)) {
        throw errorApi("El código postal debe contener exactamente 5 dígitos.");
    }

    const longitudes = {
        nombre_receptor: 120,
        calle: 120,
        numero: 30,
        colonia: 100,
        ciudad: 100,
        estado: 100
    };

    for (const [campo, maximo] of Object.entries(longitudes)) {
        if (resultado[campo].length > maximo) {
            throw errorApi(`El campo ${campo} supera la longitud permitida.`);
        }
    }

    const referencias = datos.referencias ?? "";
    if (typeof referencias !== "string") {
        throw errorApi("Las referencias deben ser texto.");
    }

    if (referencias.length > 500) {
        throw errorApi("Las referencias no pueden superar los 500 caracteres.");
    }

    resultado.referencias = referencias.trim();

    if (datos.es_principal !== undefined) {
        if (![true, false, 0, 1].includes(datos.es_principal)) {
            throw errorApi("El campo es_principal debe ser 0 o 1.");
        }

        resultado.es_principal = datos.es_principal === true ||
            datos.es_principal === 1 ? 1 : 0;
    } else if (!esActualizacion) {
        resultado.es_principal = 0;
    }

    return resultado;
}

export function obtenerTodos(idUsuario) {
    return direccionRepository.obtenerTodos(idUsuario);
}

export function obtenerPorId(id, idUsuario) {
    const direccionId = validarId(id);

    const direccion = direccionRepository.obtenerPorId(
        direccionId,
        idUsuario
    );

    if (!direccion) {
        throw errorApi("Dirección no encontrada.", 404);
    }

    return direccion;
}

export function crear(idUsuario, datos) {
    const direccion = validarDatos(datos);

    return direccionRepository.crear(idUsuario, direccion);
}

export function actualizar(id, idUsuario, datos) {
    const direccionId = validarId(id);
    const direccion = validarDatos(datos, true);

    const resultado = direccionRepository.actualizar(
        direccionId,
        idUsuario,
        direccion
    );

    if (!resultado) {
        throw errorApi("Dirección no encontrada.", 404);
    }

    return resultado;
}

export function marcarPrincipal(id, idUsuario) {
    const direccionId = validarId(id);

    const resultado = direccionRepository.marcarPrincipal(
        direccionId,
        idUsuario
    );

    if (!resultado) {
        throw errorApi("Dirección no encontrada.", 404);
    }

    return resultado;
}

export function eliminar(id, idUsuario) {
    const direccionId = validarId(id);

    const eliminado = direccionRepository.eliminar(
        direccionId,
        idUsuario
    );

    if (!eliminado) {
        throw errorApi("Dirección no encontrada.", 404);
    }

    return true;
}
