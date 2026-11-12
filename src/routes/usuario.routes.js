
import { Router } from "express";

import * as usuarioController from "../controllers/usuario.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";

const router = Router();

// Rutas públicas
router.post("/registro", usuarioController.registrarUsuario);
router.post("/login", usuarioController.iniciarSesion);

// Rutas protegidas
router.get("/perfil", autenticar, usuarioController.obtenerPerfil);
router.put("/perfil", autenticar, usuarioController.actualizarPerfil);

export default router;
