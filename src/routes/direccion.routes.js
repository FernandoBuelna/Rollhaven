
import { Router } from "express";
import * as direccionController from "../controllers/direccion.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(autenticar);

router.get("/", direccionController.obtenerTodos);
router.get("/:id", direccionController.obtenerPorId);
router.post("/", direccionController.crear);
router.put("/:id", direccionController.actualizar);
router.patch("/:id/principal", direccionController.marcarPrincipal);
router.delete("/:id", direccionController.eliminar);

export default router;
