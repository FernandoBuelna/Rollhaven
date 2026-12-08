import { Router } from "express";
import * as productoController from "../controllers/producto.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { soloAdmin } from "../middlewares/admin.middleware.js";

const router = Router();

router.get("/", productoController.obtenerProductos);
router.get("/:id", productoController.obtenerProducto);

router.post("/", autenticar, soloAdmin, productoController.crearProducto);
router.put("/:id", autenticar, soloAdmin, productoController.actualizarProducto);
router.delete("/:id", autenticar, soloAdmin, productoController.eliminarProducto);

export default router;