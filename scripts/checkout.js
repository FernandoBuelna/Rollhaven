document.addEventListener("DOMContentLoaded", () => {
  const carrito = JSON.parse(localStorage.getItem("rollhaven_carrito")) || [];

  const contenedor = document.getElementById("checkout-productos");

  if (!contenedor) return;

  if (carrito.length === 0) {
    contenedor.innerHTML = `
      <div class="empty-space">
        <div>
          <strong>Tu carrito está vacío</strong>
          <p>Agrega productos antes de continuar con la compra.</p>
        </div>
      </div>
    `;

    return;
  }

  contenedor.innerHTML = "";

  carrito.forEach((producto) => {
    const elemento = document.createElement("div");
    elemento.className = "checkout-producto";

    elemento.innerHTML = `
      <strong>${producto.nombre}</strong>
      <span>
        ${producto.cantidad} × ${formatoMoneda(producto.precio)}
      </span>
    `;

    contenedor.appendChild(elemento);
  });

  actualizarResumen(carrito);
});

function actualizarResumen(carrito) {
  const subtotal = carrito.reduce(
    (total, producto) =>
      total + Number(producto.precio) * Number(producto.cantidad),
    0
  );

  const envioSeleccionado = document.querySelector(
    'input[name="envio"]:checked'
  );

  let costoEnvio = 0;

  if (envioSeleccionado) {
    costoEnvio = envioSeleccionado.value === "express" ? 150 : 80;
  }

  const total = subtotal + costoEnvio;

  const filas = document.querySelectorAll(
    ".checkout-layout-static aside .summary-row"
  );

  if (filas.length >= 3) {
    filas[0].querySelector("span").textContent = formatoMoneda(subtotal);
    filas[1].querySelector("span").textContent = formatoMoneda(costoEnvio);
    filas[2].querySelector("span").textContent = formatoMoneda(total);
  }
}

document.addEventListener("change", (evento) => {
  if (evento.target.name === "envio") {
    const carrito = JSON.parse(localStorage.getItem("rollhaven_carrito")) || [];

    actualizarResumen(carrito);
  }
});

function formatoMoneda(cantidad) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(cantidad);
}

document.addEventListener("DOMContentLoaded", () => {
  const sesion = JSON.parse(localStorage.getItem("rollhaven_sesion"));

  if (!sesion) {
    return;
  }

  const usuarios = JSON.parse(localStorage.getItem("rollhaven_usuarios")) || [];

  const usuario = usuarios.find(
    (item) => String(item.id) === String(sesion.id),
  );

  if (!usuario) {
    return;
  }

  const nombre = document.querySelector('[name="nombrecompleto"]');
  const telefono = document.querySelector('[name="telfono"]');

  if (nombre) {
    nombre.value = usuario.nombre || "";
  }

  if (telefono) {
    telefono.value = usuario.telefono || "";
  }
});

function actualizarResumen() {
  const direccion = document.getElementById("resumen-direccion");
  const envio = document.getElementById("resumen-envio");
  const pago = document.getElementById("resumen-pago");
  const total = document.getElementById("resumen-total");

  const nombre = document.querySelector('[name="nombrecompleto"]')?.value.trim();
  const calle = document.querySelector('[name="direccin"]')?.value.trim();
  const colonia = document.querySelector('[name="colonia"]')?.value.trim();
  const ciudad = document.querySelector('[name="ciudad"]')?.value.trim();
  const estado = document.querySelector('[name="estado"]')?.value.trim();
  const codigoPostal = document.querySelector('[name="cdigopostal"]')?.value.trim();

  const envioSeleccionado = document.querySelector(
    'input[name="envio"]:checked',
  );

  const pagoSeleccionado = document.querySelector(
    'input[name="pago"]:checked',
  );

  if (direccion) {
    const partes = [
      calle,
      colonia,
      ciudad,
      estado,
      codigoPostal ? `C.P. ${codigoPostal}` : "",
    ].filter(Boolean);

    direccion.textContent = partes.length
      ? `${nombre ? nombre + " — " : ""}${partes.join(", ")}`
      : "—";
  }

  if (envio) {
    if (!envioSeleccionado) {
      envio.textContent = "—";
    } else {
      envio.textContent =
        envioSeleccionado.value === "express"
          ? "Express"
          : "Estándar";
    }
  }

  if (pago) {
    if (!pagoSeleccionado) {
      pago.textContent = "—";
    } else {
      const nombresPago = {
        tarjeta: "Tarjeta",
        transferencia: "Transferencia",
        efectivo: "Efectivo",
      };

      pago.textContent =
        nombresPago[pagoSeleccionado.value] || "—";
    }
  }

  if (total) {
    const carrito = obtenerCarrito();
    const subtotal = carrito.reduce(
      (total, producto) =>
        total + producto.precio * producto.cantidad,
      0,
    );

    const envioCosto =
      envioSeleccionado?.value === "express" ? 99 : 0;

    total.textContent = formatoMoneda(subtotal + envioCosto);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const campos = document.querySelectorAll(
    "#form-checkout input, #form-checkout textarea",
  );

  campos.forEach((campo) => {
    campo.addEventListener("input", actualizarResumen);
  });

  document.querySelectorAll('input[name="envio"], input[name="pago"]').forEach(
    (radio) => {
      radio.addEventListener("change", actualizarResumen);
    },
  );

  actualizarResumen();
});