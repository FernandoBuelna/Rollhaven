
import { Router } from "express";
import * as pedidoController from "../controllers/pedido.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(autenticar);

router.get("/", pedidoController.obtenerTodos);
router.get("/:id", pedidoController.obtenerPorId);
router.post("/", pedidoController.crear);

export default router;
