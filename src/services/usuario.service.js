
import {
    scrypt as scryptCallback,
    randomBytes,
    timingSafeEqual
} from "node:crypto";

import { promisify } from "node:util";

import * as usuarioRepository from "../repositories/usuario.repository.js";
import { generarToken } from "../config/token.js";

const scrypt = promisify(scryptCallback);

function errorApi(mensaje, status = 400) {
    return Object.assign(new Error(mensaje), { status });
}

function validarId(id) {
    if (!Number.isInteger(id) || id <= 0) {
        throw errorApi("El ID del usuario no es válido.");
    }
}

function usuarioPublico(usuario) {
    const {
        contrasena_hash,
        ...datos
    } = usuario;

    return datos;
}

async function generarHash(contrasena) {
    const salt = randomBytes(16).toString("hex");

    const hash = await scrypt(contrasena, salt, 64);

    return `scrypt$${salt}$${hash.toString("hex")}`;
}

async function verificarContrasena(contrasena, hashGuardado) {
    const partes = hashGuardado.split("$");

    if (partes.length !== 3 || partes[0] !== "scrypt") {
        return false;
    }

    const [, salt, hashOriginal] = partes;

    if (!/^[a-f0-9]{32}$/i.test(salt) ||
        !/^[a-f0-9]{128}$/i.test(hashOriginal)) {
        return false;
    }

    const hashCalculado = await scrypt(contrasena, salt, 64);

    const hashEsperado = Buffer.from(hashOriginal, "hex");

    return timingSafeEqual(hashCalculado, hashEsperado);
}

function validarNombre(valor, campo) {
    if (typeof valor !== "string" || !valor.trim()) {
        throw errorApi(`El campo ${campo} es obligatorio.`);
    }

    const nombre = valor.trim();

    if (nombre.length > 100) {
        throw errorApi(`El campo ${campo} no puede superar 100 caracteres.`);
    }

    return nombre;
}

function validarTelefono(telefono) {
    if (telefono == null || telefono === "") {
        return null;
    }

    if (typeof telefono !== "string" || telefono.length > 20) {
        throw errorApi("El teléfono no es válido.");
    }

    return telefono.trim();
}

export async function registrarUsuario(datos) {
    if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
        throw errorApi("Debes enviar los datos del usuario.");
    }

    const nombre = validarNombre(datos.nombre, "nombre");
    const apellido = validarNombre(datos.apellido, "apellido");

    const correo = typeof datos.correo === "string"
        ? datos.correo.trim().toLowerCase()
        : "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || correo.length > 254) {
        throw errorApi("Debes proporcionar un correo electrónico válido.");
    }

    const contrasena = datos.contrasena;

    if (typeof contrasena !== "string" || contrasena.length < 8 || contrasena.length > 128) {
        throw errorApi("La contraseña debe tener entre 8 y 128 caracteres.");
    }

    const existente = usuarioRepository.obtenerPorCorreo(correo);

    if (existente) {
        throw errorApi("Ya existe una cuenta con ese correo electrónico.", 409);
    }

    const contrasena_hash = await generarHash(contrasena);

    try {
        return usuarioRepository.crear({
            nombre,
            apellido,
            correo,
            contrasena_hash,
            telefono: validarTelefono(datos.telefono),
            rol: "CLIENTE"
        });
    } catch (error) {
        if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
            throw errorApi("Ya existe una cuenta con ese correo electrónico.", 409);
        }

        throw error;
    }
}

export async function iniciarSesion(datos) {
    if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
        throw errorApi("Debes enviar tus credenciales.");
    }

    const correo = typeof datos.correo === "string"
        ? datos.correo.trim().toLowerCase()
        : "";

    const contrasena = datos.contrasena;

    if (!correo || typeof contrasena !== "string") {
        throw errorApi("Debes proporcionar correo y contraseña.");
    }

    const usuario = usuarioRepository.obtenerPorCorreo(correo);

    if (!usuario || usuario.activo !== 1) {
        throw errorApi("Correo o contraseña incorrectos.", 401);
    }

    const correcta = await verificarContrasena(
        contrasena,
        usuario.contrasena_hash
    );

    if (!correcta) {
        throw errorApi("Correo o contraseña incorrectos.", 401);
    }

    const token = await generarToken(usuario);

    return {
        mensaje: "Inicio de sesión correcto.",
        token,
        usuario: usuarioPublico(usuario)
    };
}

export function obtenerPerfil(id) {
    validarId(id);

    const usuario = usuarioRepository.obtenerPorId(id);

    if (!usuario || usuario.activo !== 1) {
        throw errorApi("Usuario no encontrado.", 404);
    }

    return usuario;
}

export function actualizarPerfil(id, datos) {
    validarId(id);

    if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
        throw errorApi("Debes enviar los datos del perfil.");
    }

    const actual = usuarioRepository.obtenerPorId(id);

    if (!actual || actual.activo !== 1) {
        throw errorApi("Usuario no encontrado.", 404);
    }

    const nombre = validarNombre(datos.nombre ?? actual.nombre, "nombre");
    const apellido = validarNombre(datos.apellido ?? actual.apellido, "apellido");

    const telefono = datos.telefono === undefined
        ? actual.telefono
        : validarTelefono(datos.telefono);

    const actualizado = usuarioRepository.actualizarPerfil(id, {
        nombre,
        apellido,
        telefono
    });

    if (!actualizado) {
        throw errorApi("No fue posible actualizar el perfil.", 404);
    }

    return actualizado;
}
