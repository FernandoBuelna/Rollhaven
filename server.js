import express from "express";
import helmet from "helmet";
import cors from "cors";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

import db from "./src/config/database.js";
import { initDatabase } from "./src/config/initDatabase.js";
import { manejarErrores } from "./src/middlewares/error.middleware.js";

import categoriaRoutes from "./src/routes/categoria.routes.js";
import productoRoutes from "./src/routes/producto.routes.js";
import usuarioRoutes from "./src/routes/usuario.routes.js";
import direccionRoutes from "./src/routes/direccion.routes.js";
import carritoRoutes from "./src/routes/carrito.routes.js";
import pedidoRoutes from "./src/routes/pedido.routes.js";
import pagoRoutes from "./src/routes/pago.routes.js";
import etlRoutes from "./src/routes/etl.routes.js";
import adminRoutes from "./src/routes/admin.routes.js";
import olapRoutes from "./src/routes/olap.routes.js";
import linternaRoutes from "./src/routes/linterna.routes.js";
import bienvenidaRoutes from "./src/routes/bienvenida.routes.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                imgSrc: [
                    "'self'",
                    "data:",
                    "https://images.unsplash.com",
                    "https://*.paypal.com",
                    "https://*.paypalobjects.com"
                ],
                scriptSrc: [
                    "'self'",
                    "https://*.paypal.com",
                    "https://*.paypalobjects.com"
                ],
                connectSrc: [
                    "'self'",
                    "https://*.paypal.com",
                    "https://*.paypalobjects.com"
                ],
                frameSrc: [
                    "'self'",
                    "https://*.paypal.com"
                ]
            }
        },
        // Permite que la ventana emergente de PayPal se comunique con la tienda.
        crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" }
    })
);

app.use(cors());
app.use(express.json());

// Inicializar base de datos antes de atender solicitudes.
initDatabase();

// Rutas del backend.
app.use("/api/categorias", categoriaRoutes);
app.use("/api/productos", productoRoutes);
app.use("/api/usuarios", usuarioRoutes);
app.use("/api/direcciones", direccionRoutes);
app.use("/api/carrito", carritoRoutes);
app.use("/api/pedidos", pedidoRoutes);
app.use("/api/pagos", pagoRoutes);
app.use("/api/etl", etlRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/olap", olapRoutes);
app.use("/api/retos", linternaRoutes);
app.use("/api/retos", bienvenidaRoutes);

// Servir los archivos del frontend.
app.use("/assets", express.static(path.join(__dirname, "assets")));
app.use("/styles", express.static(path.join(__dirname, "styles")));
app.use("/scripts", express.static(path.join(__dirname, "scripts")));
app.use("/pages", express.static(path.join(__dirname, "pages")));
app.use("/admin", express.static(path.join(__dirname, "admin")));
app.get("/vendor/chart.umd.js", (req, res) => {
    res.sendFile(path.join(__dirname, "node_modules", "chart.js", "dist", "chart.umd.js"));
});

// Mostrar la página principal.
app.get(["/", "/index.html"], (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// Verificar servidor y conexión.
app.get("/api/health", (req, res) => {
    res.json({
        status: "ok",
        database: db.open ? "connected" : "disconnected"
    });
});

// Ruta inexistente.
app.use((req, res) => {
    res.status(404).json({
        error: "Ruta no encontrada."
    });
});

// Manejo global de errores.
app.use(manejarErrores);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Rollhaven ejecutándose en http://localhost:${PORT}`);
});