import { Router } from "express";

import * as adminController from "../controllers/admin.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { soloAdmin } from "../middlewares/admin.middleware.js";

const router = Router();

router.use(autenticar, soloAdmin);

router.get("/resumen", adminController.obtenerResumen);

router.get("/pedidos", adminController.obtenerPedidos);
router.get("/pedidos/:id", adminController.obtenerPedido);
router.put("/pedidos/:id", adminController.actualizarEstadoPedido);

router.get("/usuarios", adminController.obtenerUsuarios);
router.get("/usuarios/:id", adminController.obtenerUsuario);
router.put("/usuarios/:id", adminController.actualizarUsuario);

export default router;