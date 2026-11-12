
import { Router } from "express";
import * as pagoController from "../controllers/pago.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(autenticar);

router.get("/", pagoController.obtenerTodos);
router.get("/:id", pagoController.obtenerPorId);
router.post("/simular", pagoController.simular);

export default router;
