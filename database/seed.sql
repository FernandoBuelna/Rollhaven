-- ============================================================
-- DATOS INICIALES DE ROLLHAVEN
-- Categorías, productos e imágenes
-- ============================================================

-- ============================================================
-- 1. CATEGORIAS
-- ============================================================

INSERT OR IGNORE INTO categoria
(id_categoria, nombre, descripcion, activo)
VALUES
(1, 'Dados', 'Dados poliédricos y accesorios para juegos de rol.', 1),
(2, 'Accesorios', 'Accesorios y herramientas para partidas de rol.', 1),
(3, 'Manuales', 'Manuales, libros y guías para juegos de rol.', 1),
(4, 'Miniaturas', 'Miniaturas y figuras para representar aventuras.', 1),
(5, 'Juegos de rol', 'Juegos de rol de fantasía y aventuras.', 1),
(6, 'Mapas y terrenos', 'Mapas y escenarios para aventuras de rol.', 1),
(7, 'Rol futurista', 'Productos para campañas de ciencia ficción.', 1);

-- ============================================================
-- 2. PRODUCTOS
-- ============================================================

INSERT OR IGNORE INTO producto
(id_producto, nombre, descripcion, precio, stock,
 edad_minima, jugadores_min, jugadores_max,
 duracion_minutos, id_categoria, disponibilidad)
VALUES

(1,
'Set de Dados del Aventurero',
'Set de dados poliédricos para tus aventuras de rol. Incluye dados de diferentes caras para utilizar en múltiples sistemas de juego.',
349, 18, 12, 1, 1, NULL, 1, 'ACTIVO'),

(2,
'Kit del Director de Juego',
'Kit esencial para dirigir partidas de rol, con accesorios pensados para organizar encuentros y mantener la aventura bajo control.',
799, 10, 14, 2, 8, NULL, 2, 'ACTIVO'),

(3,
'Manual del Aventurero',
'Manual de referencia para jugadores que desean crear personajes, explorar mundos fantásticos y participar en nuevas aventuras.',
899, 12, 12, 2, 6, NULL, 3, 'ACTIVO'),

(4,
'Set de Dados Dragón',
'Set de dados de edición especial inspirado en criaturas legendarias. Una pieza ideal para cualquier aventurero.',
499, 8, 12, 1, 1, NULL, 1, 'ACTIVO'),

(5,
'Miniaturas de Aventureros',
'Colección de miniaturas para representar a los aventureros de tu grupo durante las partidas.',
649, 15, 12, NULL, NULL, NULL, 4, 'ACTIVO'),

(6,
'Pantalla del Director',
'Pantalla plegable para el director de juego, ideal para mantener tus notas y referencias fuera de la vista de los jugadores.',
749, 7, 14, 2, 8, NULL, 2, 'ACTIVO'),

(7,
'Mapa del Reino Perdido',
'Mapa de fantasía para planificar viajes, descubrir territorios y representar escenarios durante tus aventuras.',
299, 20, 12, 2, 8, NULL, 2, 'ACTIVO'),

(8,
'Crónicas del Reino',
'Juego de rol de fantasía medieval donde un grupo de aventureros deberá enfrentarse a criaturas, misterios y peligros.',
999, 6, 14, 3, 7, 180, 5, 'ACTIVO'),

(9,
'Horizonte Estelar',
'Juego de rol de ciencia ficción en el que los jugadores exploran sistemas desconocidos, colonias lejanas y mundos inexplorados.',
1099, 5, 14, 3, 6, 150, 7, 'ACTIVO'),

(10,
'Dados de Neón Galáctico',
'Set de dados con estética futurista para campañas de ciencia ficción, exploración espacial y aventuras tecnológicas.',
449, 9, 12, 1, 1, NULL, 7, 'ACTIVO');

-- ============================================================
-- 3. IMAGENES DE PRODUCTOS
-- ============================================================

INSERT OR IGNORE INTO producto_imagen
(id_producto, url_imagen, es_principal, orden)
VALUES

(1,
'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=900&q=80',
1, 1),

(2,
'/assets/kit-director-juego.webp',
1, 1),

(3,
'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=900&q=80',
1, 1),

(4,
'https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?auto=format&fit=crop&w=900&q=80',
1, 1),

(5,
'/assets/miniaturas-aventureros.jpg',
1, 1),

(6,
'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=900&q=80',
1, 1),

(7,
'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=900&q=80',
1, 1),

(8,
'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80',
1, 1),

(9,
'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=900&q=80',
1, 1),

(10,
'https://images.unsplash.com/photo-1516339901601-2e1b62dc0c45?auto=format&fit=crop&w=900&q=80',
1, 1);

-- ============================================================
-- FIN DE LOS DATOS INICIALES
-- ============================================================
