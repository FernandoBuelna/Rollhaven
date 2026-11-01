function formatoMoneda(cantidad) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(cantidad);
}

async function mostrarCarrito() {
  const contenedor = document.getElementById("items-carrito");

  if (!contenedor) return;

  try {
    const carrito = await carritoService.obtenerCarrito();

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

      cantidad.addEventListener("change", async () => {
        const nuevaCantidad = Number(cantidad.value);

        try {
          await carritoService.actualizarCantidad(producto.id, nuevaCantidad);

          await mostrarCarrito();
        } catch (error) {
          mostrarAlerta(error.message, "error");
          await mostrarCarrito();
        }
      });

      const subtotal = document.createElement("strong");
      subtotal.textContent = formatoMoneda(producto.subtotal);

      const botonEliminar = document.createElement("button");
      botonEliminar.type = "button";
      botonEliminar.className = "btn btn-ghost";
      botonEliminar.textContent = "Eliminar";

      botonEliminar.addEventListener("click", async () => {
        try {
          await carritoService.eliminarProducto(producto.id);
          await mostrarCarrito();
        } catch (error) {
          mostrarAlerta(error.message, "error");
        }
      });

      fila.append(nombre, precio, cantidad, subtotal, botonEliminar);
      contenedor.appendChild(fila);
    });

    const total = await carritoService.calcularTotal();

    const subtotalElemento = document.getElementById("subtotal");
    const totalElemento = document.getElementById("total");

    if (subtotalElemento) {
      subtotalElemento.textContent = formatoMoneda(total);
    }

    if (totalElemento) {
      totalElemento.textContent = formatoMoneda(total);
    }

    const botonCheckout = document.getElementById("ir-checkout");

    if (botonCheckout) {
      const vacio = carrito.length === 0;

      botonCheckout.setAttribute("aria-disabled", String(vacio));
      botonCheckout.tabIndex = vacio ? -1 : 0;
      botonCheckout.style.pointerEvents = vacio ? "none" : "auto";
      botonCheckout.style.opacity = vacio ? "0.5" : "1";
    }
  } catch (error) {
    console.error("Error al mostrar el carrito:", error);
  }
}

async function agregarAlCarrito(idProducto, cantidad = 1) {
  try {
    await carritoService.agregarProducto(idProducto, cantidad);

    await mostrarCarrito();

    mostrarAlerta("Producto agregado al carrito.", "exito");
  } catch (error) {
    mostrarAlerta(error.message, "error");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  mostrarCarrito();
});

window.addEventListener("storage", mostrarCarrito);

document.addEventListener("click", (evento) => {
  const boton = evento.target.closest("[data-agregar-carrito]");

  if (!boton) return;

  const tarjeta = boton.closest("[data-producto-id]");

  if (!tarjeta) return;

  const campoCantidad = tarjeta.querySelector('input[type="number"]');
  const cantidad = campoCantidad ? Number(campoCantidad.value) : 1;

  agregarAlCarrito(Number(tarjeta.dataset.productoId), cantidad);
});
