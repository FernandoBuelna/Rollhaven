import db from "./database.js";

const tablas = db.prepare(`
    SELECT name
    FROM sqlite_master
    WHERE type = 'table'
    AND name NOT LIKE 'sqlite_%'
`).all();

const categorias = db.prepare(`
    SELECT COUNT(*) AS total FROM categoria
`).get();

const productos = db.prepare(`
    SELECT COUNT(*) AS total FROM producto
`).get();

const imagenes = db.prepare(`
    SELECT COUNT(*) AS total FROM producto_imagen
`).get();

console.log("\n--- VERIFICACIÓN ROLLHAVEN ---");

console.log("Tablas:", tablas.length);
console.log("Categorías:", categorias.total);
console.log("Productos:", productos.total);
console.log("Imágenes:", imagenes.total);

console.table(tablas);

db.close();