
import express from "express";
import helmet from "helmet";
import cors from "cors";
import dotenv from "dotenv";

import db from "./src/config/database.js";
import { initDatabase } from "./src/config/initDatabase.js";

import categoriaRoutes from "./src/routes/categoria.routes.js";
import productoRoutes from "./src/routes/producto.routes.js";
import usuarioRoutes from "./src/routes/usuario.routes.js";
import direccionRoutes from "./src/routes/direccion.routes.js";
import carritoRoutes from "./src/routes/carrito.routes.js";
import pedidoRoutes from "./src/routes/pedido.routes.js";
import pagoRoutes from "./src/routes/pago.routes.js";

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Inicializar base de datos antes de atender solicitudes
initDatabase();

// Rutas
app.use("/api/categorias", categoriaRoutes);
app.use("/api/productos", productoRoutes);
app.use("/api/usuarios", usuarioRoutes);
app.use("/api/direcciones", direccionRoutes);
app.use("/api/carrito", carritoRoutes);
app.use("/api/pedidos", pedidoRoutes);
app.use("/api/pagos", pagoRoutes);

// Verificar servidor y conexión
app.get("/api/health", (req, res) => {
    res.json({
        status: "ok",
        database: db.open ? "connected" : "disconnected"
    });
});

// Ruta inexistente
app.use((req, res) => {
    res.status(404).json({
        error: "Ruta no encontrada."
    });
});

// Manejo global de errores
app.use((error, req, res, next) => {
    console.error(error);

    res.status(error.status || 500).json({
        error: error.message || "Error interno del servidor."
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Rollhaven API ejecutándose en http://localhost:${PORT}`);
});