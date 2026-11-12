
import { Router } from "express";
import * as carritoController from "../controllers/carrito.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(autenticar);

router.get("/", carritoController.obtenerCarrito);
router.post("/items", carritoController.agregarProducto);
router.put("/items/:idProducto", carritoController.actualizarCantidad);
router.delete("/items/:idProducto", carritoController.eliminarProducto);
router.delete("/", carritoController.vaciarCarrito);

export default router;
