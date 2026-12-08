import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { scrypt as scryptCallback, randomBytes } from "node:crypto";
import { promisify } from "node:util";

import db from "../config/database.js";
import * as usuarioRepository from "../repositories/usuario.repository.js";

const scrypt = promisify(scryptCallback);

// Mismo formato que usa usuario.service.js al registrar.
async function generarHash(contrasena) {
    const salt = randomBytes(16).toString("hex");
    const hash = await scrypt(contrasena, salt, 64);

    return `scrypt$${salt}$${hash.toString("hex")}`;
}

const rl = readline.createInterface({ input, output });

try {
    console.log("\nCrear usuario ADMINISTRADOR de Rollhaven\n");

    const nombre = (await rl.question("Nombre: ")).trim();
    const apellido = (await rl.question("Apellido: ")).trim();
    const correo = (await rl.question("Correo: ")).trim().toLowerCase();
    const contrasena = await rl.question("Contraseña (mínimo 8 caracteres): ");

    if (!nombre || !apellido) {
        throw new Error("El nombre y el apellido son obligatorios.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        throw new Error("El correo no es válido.");
    }

    if (contrasena.length < 8 || contrasena.length > 128) {
        throw new Error("La contraseña debe tener entre 8 y 128 caracteres.");
    }

    if (usuarioRepository.obtenerPorCorreo(correo)) {
        throw new Error("Ya existe una cuenta con ese correo.");
    }

    const usuario = usuarioRepository.crear({
        nombre,
        apellido,
        correo,
        contrasena_hash: await generarHash(contrasena),
        telefono: null,
        rol: "ADMIN"
    });

    console.log(`\nAdministrador creado: ${usuario.correo} (id ${usuario.id_usuario}, rol ${usuario.rol})`);
} catch (error) {
    console.error(`\nError: ${error.message}`);
    process.exitCode = 1;
} finally {
    rl.close();
    db.close();
}