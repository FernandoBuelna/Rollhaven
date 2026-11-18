import { SignJWT, jwtVerify } from "jose";
import dotenv from "dotenv";

dotenv.config();

const secreto = process.env.JWT_SECRET;

if (!secreto || secreto.length < 32) {
    throw new Error("JWT_SECRET no está configurado o es demasiado corto.");
}

const clave = new TextEncoder().encode(secreto);

export async function generarToken(usuario) {
    return new SignJWT({
        rol: usuario.rol
    })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(String(usuario.id_usuario))
        .setIssuedAt()
        .setExpirationTime(process.env.JWT_EXPIRES_IN || "24h")
        .sign(clave);
}

export async function verificarToken(token) {
    const { payload } = await jwtVerify(token, clave, {
        algorithms: ["HS256"]
    });

    return payload;
}
