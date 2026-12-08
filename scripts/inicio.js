
const enlaceCuenta = document.getElementById("enlace-cuenta");

async function iniciarPagina() {
  // Iniciar la carga de destacados sin esperar la validacion de sesion.
  const cargaDestacados = cargarProductosDestacados();

  const estamosEnPages = window.location.pathname.includes("/pages/");
  const rutaBase = estamosEnPages ? "" : "pages/";

  const token = localStorage.getItem("rollhaven_token");
  let sesionValida = false;
  let sesion = null;

  if (token) {
    try {
      const perfil = await api.get("/usuarios/perfil");

      sesionValida = true;

      sesion = JSON.parse(
        localStorage.getItem("rollhaven_sesion")
      );

      const usuario = perfil.usuario || perfil;

      if (usuario.nombre) {
        sesion = {
          ...(sesion || {}),
          ...usuario
        };

        localStorage.setItem(
          "rollhaven_sesion",
          JSON.stringify(sesion)
        );
      }

    } catch (error) {
      console.error("No se pudo validar la sesión:", error);

    }
  } else {
    localStorage.removeItem("rollhaven_sesion");
  }

  if (enlaceCuenta) {
    if (sesionValida) {
      enlaceCuenta.href = `${rutaBase}cuenta.html`;
      enlaceCuenta.querySelector("span").textContent = "Mi cuenta";
    } else {
      enlaceCuenta.href = `${rutaBase}login.html`;
      enlaceCuenta.querySelector("span").textContent = "Login / Registro";
    }
  }

  // Esperar la carga de destacados antes de terminar la inicializacion.
  await cargaDestacados;

  // Mostrar bienvenida solamente una vez por pestaña.
  if (sessionStorage.getItem("rollhaven_bienvenida") === null) {
    if (sesionValida) {
      mostrarAlerta(
        `Bienvenido, ${sesion?.nombre || "aventurero"}.`,
        "exito"
      );
    } else {
      mostrarAlerta("Bienvenido a Rollhaven.", "info");
    }

    sessionStorage.setItem("rollhaven_bienvenida", "1");
  }
}

async function cargarProductosDestacados() {
  const contenedor = document.getElementById("productos-destacados");

  if (!contenedor) return;

  try {
    const productos = await productoService.obtenerProductosActivos();

    contenedor.innerHTML = "";

    productos.slice(0, 4).forEach(producto => {
      const tarjeta = document.createElement("article");
      tarjeta.className = "product-card";

      const imagen = document.createElement("img");
      imagen.src = producto.imagen || "/assets/rollhaven-logo.png";
      imagen.alt = producto.nombre;
      imagen.loading = "lazy";

      const cuerpo = document.createElement("div");
      cuerpo.className = "product-card-body";

      const categoria = document.createElement("span");
      categoria.className = "eyebrow";
      categoria.textContent = producto.categoria;

      const nombre = document.createElement("h3");
      nombre.textContent = producto.nombre;

      const precio = document.createElement("strong");
      precio.textContent =
        `$${Number(producto.precio).toFixed(2)} MXN`;

      const enlace = document.createElement("a");
      enlace.className = "btn btn-outline";
      enlace.href = `/pages/detalle.html?id=${producto.id}`;
      enlace.textContent = "Ver producto";

      cuerpo.append(categoria, nombre, precio, enlace);
      tarjeta.append(imagen, cuerpo);
      contenedor.appendChild(tarjeta);
    });

    if (productos.length === 0) {
      contenedor.textContent = "No hay productos disponibles.";
    }

  } catch (error) {
    console.error("Error al cargar destacados:", error);
    contenedor.textContent = "No se pudieron cargar los productos.";
  }
}

iniciarPagina();
