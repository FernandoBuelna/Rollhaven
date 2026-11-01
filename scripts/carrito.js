const CLAVE_CARRITO = "rollhaven_carrito";

function obtenerCarrito() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE_CARRITO) || "[]");

    return Array.isArray(datos) ? datos : [];
  } catch (error) {
    return [];
  }
}

function guardarCarrito(carrito) {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));

  mostrarCarrito();
}


function agregarProducto(producto) {
  if (
    !producto ||
    producto.id === undefined ||
    producto.id === null ||
    String(producto.id).trim() === "" ||
    !String(producto.nombre || "").trim() ||
    producto.precio === "" ||
    producto.precio === null ||
    !Number.isFinite(Number(producto.precio)) ||
    Number(producto.precio) < 0
  ) {
    return false;
  }

  const cantidad = Number(producto.cantidad ?? 1);

  if (!Number.isSafeInteger(cantidad) || cantidad < 1) {
    return false;
  }

  const carrito = obtenerCarrito();

  const existente = carrito.find(
    (item) => String(item.id) === String(producto.id),
  );

  if (existente) {
    existente.cantidad += cantidad;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: Number(producto.precio),
      imagen: producto.imagen || "",
      cantidad: cantidad,
    });
  }

  guardarCarrito(carrito);
  return true;
}

function modificarCantidad(id, cantidad) {
  if (!Number.isInteger(cantidad) || cantidad < 1) {
    return;
  }

  const carrito = obtenerCarrito();

  const producto = carrito.find((item) => String(item.id) === String(id));

  if (producto) {
    producto.cantidad = cantidad;
    guardarCarrito(carrito);
  }
}

function eliminarProducto(id) {
  const carrito = obtenerCarrito().filter(
    (item) => String(item.id) !== String(id),
  );

  guardarCarrito(carrito);
}

function calcularSubtotal() {
  return obtenerCarrito().reduce(
    (total, producto) => total + producto.precio * producto.cantidad,
    0,
  );
}

function calcularTotal() {
  return calcularSubtotal();
}

function mostrarCarrito() {
  const contenedor = document.getElementById("items-carrito");

  if (!contenedor) return;

  const carrito = obtenerCarrito();

  contenedor.innerHTML = "";

  if (carrito.length === 0) {
    contenedor.innerHTML = `
      <div class="empty-space">
        <div>
          <strong>Tu carrito está vacío</strong>
          <p>Agrega productos desde el catálogo.</p>
        </div>
      </div>
    `;
  }

  carrito.forEach((producto) => {
    const fila = document.createElement("div");
    fila.className = "cart-producto";

    const nombre = document.createElement("h3");
    nombre.textContent = producto.nombre;

    const precio = document.createElement("p");
    precio.textContent = `Precio: ${formatoMoneda(producto.precio)}`;

    const cantidad = document.createElement("input");
    cantidad.type = "number";
    cantidad.min = "1";
    cantidad.step = "1";
    cantidad.value = producto.cantidad;
    cantidad.className = "field";

    cantidad.addEventListener("change", () => {
      const nuevaCantidad = Number(cantidad.value);

      if (!Number.isInteger(nuevaCantidad) || nuevaCantidad < 1) {
        cantidad.value = producto.cantidad;
        return;
      }

      modificarCantidad(producto.id, nuevaCantidad);
      mostrarCarrito();
    });

    const subtotal = document.createElement("strong");
    subtotal.textContent = formatoMoneda(producto.precio * producto.cantidad);

    const botonEliminar = document.createElement("button");
    botonEliminar.type = "button";
    botonEliminar.className = "btn btn-ghost";
    botonEliminar.textContent = "Eliminar";

    botonEliminar.addEventListener("click", () => {
      eliminarProducto(producto.id);
      mostrarCarrito();
    });

    fila.append(nombre, precio, cantidad, subtotal, botonEliminar);

    contenedor.appendChild(fila);
  });

  actualizarTotales();
  const botonCheckout = document.getElementById("ir-checkout");

  if (botonCheckout) {
    const vacio = carrito.length === 0;

    botonCheckout.setAttribute("aria-disabled", String(vacio));
    botonCheckout.tabIndex = vacio ? -1 : 0;
    botonCheckout.style.pointerEvents = vacio ? "none" : "auto";
    botonCheckout.style.opacity = vacio ? "0.5" : "1";
  }
}

function formatoMoneda(cantidad) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(cantidad);
}

function actualizarTotales() {
  const subtotal = document.getElementById("subtotal");
  const total = document.getElementById("total");

  if (subtotal) {
    subtotal.textContent = formatoMoneda(calcularSubtotal());
  }

  if (total) {
    total.textContent = formatoMoneda(calcularTotal());
  }
}

document.addEventListener("DOMContentLoaded", mostrarCarrito);

window.addEventListener("storage", mostrarCarrito);


document.addEventListener("click", function (evento) {
  const boton = evento.target.closest("[data-agregar-carrito]");

  if (!boton) return;

  const tarjeta = boton.closest("[data-producto-id]");

  if (!tarjeta) return;

  const producto = {
    id: tarjeta.dataset.productoId,
    nombre: tarjeta.dataset.nombre,
    precio: tarjeta.dataset.precio,
    imagen: tarjeta.dataset.imagen || "",
    cantidad: 1,
  };

  const agregado = agregarProducto(producto);

  if (agregado) {
    mostrarAlerta("Producto agregado al carrito.", "exito");
  } else {
    mostrarAlerta("No se pudo agregar el producto.", "error");
  }
});
