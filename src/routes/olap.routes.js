import { Router } from "express";

import * as olapController from "../controllers/olap.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { soloAdmin } from "../middlewares/admin.middleware.js";

const router = Router();

router.use(autenticar, soloAdmin);

router.get("/opciones", olapController.obtenerOpciones);
router.get("/consulta", olapController.consultar);

export default router;