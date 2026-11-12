
import { Router } from "express";

import * as categoriaController from "../controllers/categoria.controller.js";

const router = Router();

router.get("/", categoriaController.obtenerCategorias);
router.get("/:id", categoriaController.obtenerCategoria);
router.post("/", categoriaController.crearCategoria);
router.put("/:id", categoriaController.actualizarCategoria);
router.delete("/:id", categoriaController.eliminarCategoria);

export default router;
