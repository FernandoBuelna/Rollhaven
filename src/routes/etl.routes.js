import { Router } from "express";

import * as etlController from "../controllers/etl.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { soloAdmin } from "../middlewares/admin.middleware.js";

const router = Router();

router.use(autenticar, soloAdmin);

router.get("/estado", etlController.obtenerEstado);
router.get("/historial", etlController.obtenerHistorial);
router.post("/ejecutar", etlController.ejecutar);
router.post("/reporte-powerbi", etlController.importarReportePowerBI);

export default router;