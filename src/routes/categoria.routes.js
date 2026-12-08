import { Router } from "express";

import * as categoriaController from "../controllers/categoria.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { soloAdmin } from "../middlewares/admin.middleware.js";

const router = Router();

router.get("/", categoriaController.obtenerCategorias);
router.get("/:id", categoriaController.obtenerCategoria);

router.post("/", autenticar, soloAdmin, categoriaController.crearCategoria);
router.put("/:id", autenticar, soloAdmin, categoriaController.actualizarCategoria);
router.delete("/:id", autenticar, soloAdmin, categoriaController.eliminarCategoria);

export default router;