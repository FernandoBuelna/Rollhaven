const productosIniciales = [
  {
    id: 1,
    nombre: "Set de Dados del Aventurero",
    categoria: "Dados",
    precio: 349,
    stock: 18,
    edadMinima: 12,
    jugadoresMin: 1,
    jugadoresMax: 1,
    duracionMinutos: null,
    disponibilidad: "DISPONIBLE",
    imagen:
      "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=900&q=80",
    descripcion:
      "Set de dados poliédricos para tus aventuras de rol. Incluye dados de diferentes caras para utilizar en múltiples sistemas de juego.",
  },

  {
    id: 2,
    nombre: "Kit del Director de Juego",
    categoria: "Accesorios",
    precio: 799,
    stock: 10,
    edadMinima: 14,
    jugadoresMin: 2,
    jugadoresMax: 8,
    duracionMinutos: null,
    disponibilidad: "DISPONIBLE",
    imagen:
      "https://images.unsplash.com/photo-1606503153255-59d8b8b4c9b2?auto=format&fit=crop&w=900&q=80",
    descripcion:
      "Kit esencial para dirigir partidas de rol, con accesorios pensados para organizar encuentros y mantener la aventura bajo control.",
  },

  {
    id: 3,
    nombre: "Manual del Aventurero",
    categoria: "Manuales",
    precio: 899,
    stock: 12,
    edadMinima: 12,
    jugadoresMin: 2,
    jugadoresMax: 6,
    duracionMinutos: null,
    disponibilidad: "DISPONIBLE",
    imagen:
      "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=900&q=80",
    descripcion:
      "Manual de referencia para jugadores que desean crear personajes, explorar mundos fantásticos y participar en nuevas aventuras.",
  },

  {
    id: 4,
    nombre: "Set de Dados Dragón",
    categoria: "Dados",
    precio: 499,
    stock: 8,
    edadMinima: 12,
    jugadoresMin: 1,
    jugadoresMax: 1,
    duracionMinutos: null,
    disponibilidad: "DISPONIBLE",
    imagen:
      "https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?auto=format&fit=crop&w=900&q=80",
    descripcion:
      "Set de dados de edición especial inspirado en criaturas legendarias. Una pieza ideal para cualquier aventurero.",
  },

  {
    id: 5,
    nombre: "Miniaturas de Aventureros",
    categoria: "Miniaturas",
    precio: 649,
    stock: 15,
    edadMinima: 12,
    jugadoresMin: null,
    jugadoresMax: null,
    duracionMinutos: null,
    disponibilidad: "DISPONIBLE",
    imagen:
      "https://images.unsplash.com/photo-1577083552431-6e5fd01988a5?auto=format&fit=crop&w=900&q=80",
    descripcion:
      "Colección de miniaturas para representar a los aventureros de tu grupo durante las partidas.",
  },

  {
    id: 6,
    nombre: "Pantalla del Director",
    categoria: "Accesorios",
    precio: 749,
    stock: 7,
    edadMinima: 14,
    jugadoresMin: 2,
    jugadoresMax: 8,
    duracionMinutos: null,
    disponibilidad: "DISPONIBLE",
    imagen:
      "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=900&q=80",
    descripcion:
      "Pantalla plegable para el director de juego, ideal para mantener tus notas y referencias fuera de la vista de los jugadores.",
  },

  {
    id: 7,
    nombre: "Mapa del Reino Perdido",
    categoria: "Accesorios",
    precio: 299,
    stock: 20,
    edadMinima: 12,
    jugadoresMin: 2,
    jugadoresMax: 8,
    duracionMinutos: null,
    disponibilidad: "DISPONIBLE",
    imagen:
      "https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=900&q=80",
    descripcion:
      "Mapa de fantasía para planificar viajes, descubrir territorios y representar escenarios durante tus aventuras.",
  },

  {
    id: 8,
    nombre: "Crónicas del Reino",
    categoria: "Juegos de rol",
    precio: 999,
    stock: 6,
    edadMinima: 14,
    jugadoresMin: 3,
    jugadoresMax: 7,
    duracionMinutos: 180,
    disponibilidad: "DISPONIBLE",
    imagen:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80",
    descripcion:
      "Juego de rol de fantasía medieval donde un grupo de aventureros deberá enfrentarse a criaturas, misterios y peligros.",
  },

  {
    id: 9,
    nombre: "Horizonte Estelar",
    categoria: "Rol futurista",
    precio: 1099,
    stock: 5,
    edadMinima: 14,
    jugadoresMin: 3,
    jugadoresMax: 6,
    duracionMinutos: 150,
    disponibilidad: "DISPONIBLE",
    imagen:
      "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=900&q=80",
    descripcion:
      "Juego de rol de ciencia ficción en el que los jugadores exploran sistemas desconocidos, colonias lejanas y mundos inexplorados.",
  },

  {
    id: 10,
    nombre: "Dados de Neón Galáctico",
    categoria: "Rol futurista",
    precio: 449,
    stock: 9,
    edadMinima: 12,
    jugadoresMin: 1,
    jugadoresMax: 1,
    duracionMinutos: null,
    disponibilidad: "PREVENTA",
    imagen:
      "https://images.unsplash.com/photo-1516339901601-2e1b62dc0c45?auto=format&fit=crop&w=900&q=80",
    descripcion:
      "Set de dados con estética futurista para campañas de ciencia ficción, exploración espacial y aventuras tecnológicas.",
  },
];

const categoriasIniciales = [
  {
    id: 1,
    nombre: "Dados",
    descripcion: "Dados para juegos de rol",
    activo: true,
  },
  {
    id: 2,
    nombre: "Accesorios",
    descripcion: "Accesorios para partidas",
    activo: true,
  },
  {
    id: 3,
    nombre: "Manuales",
    descripcion: "Manuales y libros de rol",
    activo: true,
  },
  {
    id: 4,
    nombre: "Miniaturas",
    descripcion: "Miniaturas para aventuras",
    activo: true,
  },
  {
    id: 5,
    nombre: "Juegos de rol",
    descripcion: "Juegos de rol de fantasía",
    activo: true,
  },
  {
    id: 6,
    nombre: "Mapas y terrenos",
    descripcion: "Mapas y escenarios para aventuras de rol",
    activo: true,
  },
];

const usuariosIniciales = [
    {
        id: 1,
        nombre: "Administrador",
        apellido: "Rollhaven",
        correo: "admin@rollhaven.com",
        contrasena: "123",
        telefono: "0000000000",
        rol: "ADMIN",
        activo: true
    }
];