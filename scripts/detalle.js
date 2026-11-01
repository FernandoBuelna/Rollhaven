const listaProductos = document.getElementById("lista-productos");
const totalProductos = document.getElementById("total-productos");

let productos = [];

async function cargarProductos() {
  try {
    productos = await productoService.obtenerProductos();

    cargarCatalogo(productos);
    cargarDetalleProducto();
  } catch (error) {
    console.error("Error al cargar los productos:", error);
  }
}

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
        </p>
      </div>

      <div class="product-actions">
        <span class="product-status">${producto.disponibilidad}</span>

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

  document.title = `${producto.nombre} | Rollhaven`;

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

document.addEventListener("DOMContentLoaded", async () => {
  await cargarProductos();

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
