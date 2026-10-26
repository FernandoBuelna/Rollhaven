const productos = [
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
    imagen: "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=900&q=80",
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
    imagen: "https://images.unsplash.com/photo-1606503153255-59d8b8b4c9b2?auto=format&fit=crop&w=900&q=80",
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
    imagen: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=900&q=80",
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
    imagen: "https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?auto=format&fit=crop&w=900&q=80",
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
    imagen: "https://images.unsplash.com/photo-1577083552431-6e5fd01988a5?auto=format&fit=crop&w=900&q=80",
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
    imagen: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=900&q=80",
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
    imagen: "https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=900&q=80",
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
    imagen: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80",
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
    imagen: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=900&q=80",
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
    imagen: "https://images.unsplash.com/photo-1516339901601-2e1b62dc0c45?auto=format&fit=crop&w=900&q=80",
    descripcion:
      "Set de dados con estética futurista para campañas de ciencia ficción, exploración espacial y aventuras tecnológicas.",
  },
];

const listaProductos = document.getElementById("lista-productos");
const totalProductos = document.getElementById("total-productos");

function textoJugadores(producto) {
  if (producto.jugadoresMin == null || producto.jugadoresMax == null) {
    return "No aplica";
  }

  if (producto.jugadoresMin === producto.jugadoresMax) {
    return `${producto.jugadoresMin} jugadores`;
  }

  return `${producto.jugadoresMin}-${producto.jugadoresMax} jugadores`;
}

function textoDuracion(producto) {
  if (producto.duracionMinutos == null) {
    return "Variable";
  }

  return `${producto.duracionMinutos} min`;
}

function cargarCatalogo(lista = productos) {
  if (!listaProductos) {
    return;
  }

  listaProductos.innerHTML = "";

  lista.forEach((producto) => {
    const tarjeta = document.createElement("article");

    tarjeta.className = "product-card";
    tarjeta.dataset.productoId = producto.id;
    tarjeta.dataset.nombre = producto.nombre;
    tarjeta.dataset.precio = producto.precio;
    tarjeta.dataset.imagen = producto.imagen;

    tarjeta.innerHTML = `
      <img
        src="${producto.imagen}"
        alt="${producto.nombre}"
        loading="lazy"
      >

      <div class="product-card-body">
        <span class="eyebrow">${producto.categoria}</span>

        <h3>${producto.nombre}</h3>

        <p class="subtle">
          Edad: ${producto.edadMinima}+ |
          ${textoJugadores(producto)} |
          ${textoDuracion(producto)}
        </p>

        <strong>$${producto.precio.toFixed(2)} MXN</strong>

        <p class="subtle">
          Stock: ${producto.stock}
          ${producto.disponibilidad === "PREVENTA" ? " | PREVENTA" : ""}
        </p>

        <div class="product-actions">
          <a
            class="btn btn-outline"
            href="detalle.html?id=${producto.id}"
          >
            Ver detalle
          </a>

          <button
            type="button"
            class="btn"
            data-agregar-carrito
          >
            Agregar al carrito
          </button>
        </div>
      </div>
    `;

    listaProductos.appendChild(tarjeta);
  });

  if (totalProductos) {
    totalProductos.textContent = `${lista.length} producto${lista.length === 1 ? "" : "s"}`;
  }
}

function aplicarFiltros() {
  if (typeof obtenerFiltrosSeleccionados !== "function") {
    cargarCatalogo(productos);
    return;
  }

  const filtros = obtenerFiltrosSeleccionados();
  const productosFiltrados = filtrarProductos(productos, filtros);

  cargarCatalogo(productosFiltrados);
}

document.addEventListener("DOMContentLoaded", () => {
  cargarCatalogo(productos);

  const parametros = new URLSearchParams(window.location.search);
  const categoriaURL = parametros.get("categoria");

  if (categoriaURL) {
    const checkboxCategoria = Array.from(
      document.querySelectorAll('input[name="categora"]'),
    ).find((checkbox) => checkbox.value === categoriaURL);

    if (checkboxCategoria) {
      checkboxCategoria.checked = true;
      aplicarFiltros();
    }
  }

  const controlesFiltro = document.querySelectorAll(
    'input[name="edadrecomendada"], ' +
      'input[name="nmerodejugadores"], ' +
      'input[name="duracin"], ' +
      'input[name="categora"]',
  );

  controlesFiltro.forEach((control) => {
    control.addEventListener("change", aplicarFiltros);
  });

  const botonLimpiar = document.querySelector(".filters .btn-outline");

  if (botonLimpiar) {
    botonLimpiar.addEventListener("click", () => {
      controlesFiltro.forEach((control) => {
        control.checked = false;
      });

      cargarCatalogo(productos);
    });
  }
});

function cargarDetalleProducto() {
  const nombreElemento = document.getElementById("nombre-producto");

  if (!nombreElemento) {
    return;
  }

  const parametros = new URLSearchParams(window.location.search);
  const idProducto = Number(parametros.get("id"));

  const producto = productos.find((p) => p.id === idProducto);

  if (!producto) {
    nombreElemento.textContent = "Producto no encontrado";
    document.getElementById("descripcion-corta").textContent =
      "No se encontró el producto solicitado.";
    return;
  }

  document.title = `${producto.nombre} | Luddo Store`;

  document.getElementById("categoria-producto").textContent =
    producto.categoria;

  nombreElemento.textContent = producto.nombre;

  document.getElementById("descripcion-corta").textContent =
    producto.descripcion;

  document.getElementById("precio-producto").textContent =
    `$${producto.precio.toFixed(2)} MXN`;

  document.getElementById("edad-producto").textContent =
    `${producto.edadMinima}+ años`;

  document.getElementById("jugadores-producto").textContent =
    textoJugadores(producto);

  document.getElementById("duracion-producto").textContent =
    textoDuracion(producto);

  document.getElementById("dificultad-producto").textContent =
    "No especificada";

  document.getElementById("stock-producto").textContent =
    producto.disponibilidad === "PREVENTA"
      ? `Preventa · Stock: ${producto.stock}`
      : `Disponible · Stock: ${producto.stock}`;

  document.getElementById("descripcion-producto").textContent =
    producto.descripcion;

  const contenedorImagen = document.getElementById("imagen-producto");
  contenedorImagen.innerHTML = `
    <img
      class="demo-img"
      src="${producto.imagen}"
      alt="${producto.nombre}"
    >
  `;

  const galeria = document.getElementById("galeria");
  if (galeria) {
    galeria.style.display = "none";
  }

  const botonCarrito = document.querySelector("[data-agregar-carrito]");

  if (botonCarrito) {
    const contenedorProducto = botonCarrito.closest(".panel");

    contenedorProducto.dataset.productoId = producto.id;
    contenedorProducto.dataset.nombre = producto.nombre;
    contenedorProducto.dataset.precio = producto.precio;
    contenedorProducto.dataset.imagen = producto.imagen;
  }

  const espacioVacio = document.querySelector('[data-template="empty"]');

  if (espacioVacio) {
    espacioVacio.style.display = "none";
  }
}

document.addEventListener("DOMContentLoaded", cargarDetalleProducto);
