import { Router } from "express";

import * as pagoController from "../controllers/pago.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(autenticar);

router.get("/paypal/config", pagoController.obtenerConfigPaypal);
router.post("/paypal/orden", pagoController.crearOrdenPaypal);
router.post("/paypal/capturar", pagoController.capturarPaypal);
router.post("/efectivo", pagoController.pagarEfectivo);

router.get("/", pagoController.obtenerTodos);
router.get("/:id", pagoController.obtenerPorId);

export default router;