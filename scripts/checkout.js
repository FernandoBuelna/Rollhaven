let carritoCheckout = [];

const COSTOS_ENVIO = {
  estandar: 80,
  express: 150,
};

function formatoMoneda(cantidad) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(cantidad);
}

async function cargarCheckout() {
  try {
    const sesion = await usuarioService.obtenerSesion();

    if (!sesion) {
      mostrarAlerta("Debes iniciar sesión para comprar.", "error");
      return;
    }

    carritoCheckout = await carritoService.obtenerCarrito();

    if (carritoCheckout.length === 0) {
      document.getElementById("checkout-productos").innerHTML = `
        <div class="empty-space">
          <div>
            <strong>Tu carrito está vacío</strong>
            <p>Agrega productos antes de continuar.</p>
          </div>
        </div>
      `;

      const boton = document.getElementById("confirmar-pedido");
      if (boton) boton.disabled = true;

      return;
    }

    mostrarProductosCheckout();
    await cargarDatosUsuario();
    await cargarDireccionesGuardadas();
    actualizarResumen();
  } catch (error) {
    console.error("Error al cargar el checkout:", error);
    mostrarAlerta("No se pudo cargar el checkout.", "error");
  }
}

function mostrarProductosCheckout() {
  const contenedor = document.getElementById("checkout-productos");

  if (!contenedor) return;

  contenedor.innerHTML = "";

  carritoCheckout.forEach((producto) => {
    const elemento = document.createElement("div");
    elemento.className = "checkout-producto";

    const nombre = document.createElement("strong");
    nombre.textContent = producto.nombre;

    const cantidad = document.createElement("span");
    cantidad.textContent = `${producto.cantidad} × ${formatoMoneda(producto.precio)}`;

    elemento.append(nombre, cantidad);
    contenedor.appendChild(elemento);
  });
}

async function cargarDatosUsuario() {
  const sesion = await usuarioService.obtenerSesion();

  if (!sesion) return;

  const usuarios = await usuarioService.obtenerUsuarios();

  const usuario = usuarios.find(
    (item) => Number(item.id) === Number(sesion.id),
  );

  if (!usuario) return;

  const nombre = document.querySelector('[name="nombrecompleto"]');
  const telefono = document.querySelector('[name="telfono"]');

  if (nombre) {
    nombre.value = `${usuario.nombre || ""} ${usuario.apellido || ""}`.trim();
  }

  if (telefono) {
    telefono.value = usuario.telefono || "";
  }
}

function obtenerSubtotal() {
  return carritoCheckout.reduce(
    (total, producto) => total + producto.subtotal,
    0,
  );
}

function obtenerCostoEnvio() {
  const seleccionado = document.querySelector('input[name="envio"]:checked');

  return seleccionado ? COSTOS_ENVIO[seleccionado.value] || 0 : 0;
}

function actualizarResumen() {
  const subtotal = obtenerSubtotal();
  const costoEnvio = obtenerCostoEnvio();
  const total = subtotal + costoEnvio;

  const subtotalElemento = document.getElementById("checkout-subtotal");
  const envioElemento = document.getElementById("checkout-envio");
  const totalElemento = document.getElementById("checkout-total");
  const resumenTotal = document.getElementById("resumen-total");

  if (subtotalElemento) {
    subtotalElemento.textContent = formatoMoneda(subtotal);
  }

  if (envioElemento) {
    envioElemento.textContent = formatoMoneda(costoEnvio);
  }

  if (totalElemento) {
    totalElemento.textContent = formatoMoneda(total);
  }

  if (resumenTotal) {
    resumenTotal.textContent = formatoMoneda(total);
  }

  actualizarConfirmacion();
}

function actualizarConfirmacion() {
  const direccion = document.getElementById("resumen-direccion");
  const envio = document.getElementById("resumen-envio");
  const pago = document.getElementById("resumen-pago");

  const nombre = document
    .querySelector('[name="nombrecompleto"]')
    ?.value.trim();
  const calle = document.querySelector('[name="direccin"]')?.value.trim();
  const numero = document.querySelector('[name="numero"]')?.value.trim();
  const colonia = document.querySelector('[name="colonia"]')?.value.trim();
  const ciudad = document.querySelector('[name="ciudad"]')?.value.trim();
  const estado = document.querySelector('[name="estado"]')?.value.trim();
  const cp = document.querySelector('[name="cdigopostal"]')?.value.trim();

  const envioSeleccionado = document.querySelector(
    'input[name="envio"]:checked',
  );

  const pagoSeleccionado = document.querySelector('input[name="pago"]:checked');

  if (direccion) {
    const partes = [
      calle,
      numero ? `N.º ${numero}` : "",
      colonia,
      ciudad,
      estado,
      cp ? `C.P. ${cp}` : "",
    ].filter(Boolean);

    direccion.textContent = partes.length
      ? `${nombre ? nombre + " — " : ""}${partes.join(", ")}`
      : "—";
  }

  if (envio) {
    envio.textContent = envioSeleccionado
      ? envioSeleccionado.value === "express"
        ? "Express"
        : "Estándar"
      : "—";
  }

  if (pago) {
    const nombresPago = {
      tarjeta: "Tarjeta",
      transferencia: "Transferencia",
      efectivo: "Efectivo",
    };

    pago.textContent = pagoSeleccionado
      ? nombresPago[pagoSeleccionado.value]
      : "—";
  }
}

async function confirmarPedido() {
  const formulario = document.getElementById("form-checkout");

  if (!formulario.checkValidity()) {
    formulario.reportValidity();
    return;
  }

  const envioSeleccionado = document.querySelector(
    'input[name="envio"]:checked',
  );

  const pagoSeleccionado = document.querySelector('input[name="pago"]:checked');

  if (!envioSeleccionado) {
    mostrarAlerta("Selecciona un método de envío.", "error");
    return;
  }

  if (!pagoSeleccionado) {
    mostrarAlerta("Selecciona un método de pago.", "error");
    return;
  }

  const direccion = {
    nombre_receptor: document
      .querySelector('[name="nombrecompleto"]')
      .value.trim(),
    telefono: document.querySelector('[name="telfono"]').value.trim(),
    calle: document.querySelector('[name="direccin"]').value.trim(),
    numero: document.querySelector('[name="numero"]').value.trim(),
    colonia: document.querySelector('[name="colonia"]').value.trim(),
    ciudad: document.querySelector('[name="ciudad"]').value.trim(),
    estado: document.querySelector('[name="estado"]').value.trim(),
    codigo_postal: document.querySelector('[name="cdigopostal"]').value.trim(),
    referencias: document.querySelector('[name="referencias"]').value.trim(),
  };

  const boton = document.getElementById("confirmar-pedido");

  try {
    boton.disabled = true;
    boton.textContent = "Procesando pedido...";

    const direccionSeleccionada = document.querySelector(
      'input[name="direccion-guardada"]:checked',
    );

    let direccionPedido;

    if (direccionSeleccionada) {
      direccionPedido = await direccionService.obtenerDireccion(
        Number(direccionSeleccionada.value),
      );
    } else {
      direccionPedido = await direccionService.agregarDireccion(direccion);
    }

    const pedido = await pedidoService.crearPedido(
      direccionPedido.id,
      obtenerCostoEnvio(),
      pagoSeleccionado.value,
    );

    mostrarAlerta(`¡Pedido #${pedido.id} creado correctamente!`, "exito");

    carritoCheckout = [];
    mostrarProductosCheckout();
    actualizarResumen();

    formulario.reset();

    document.getElementById("checkout-productos").innerHTML = `
      <div class="empty-space">
        <div>
          <strong>Pedido realizado</strong>
          <p>Gracias por comprar en Rollhaven.</p>
        </div>
      </div>
    `;
  } catch (error) {
    mostrarAlerta(error.message, "error");
  } finally {
    boton.disabled = false;
    boton.textContent = "Confirmar pedido";
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  await cargarCheckout();

  const formulario = document.getElementById("form-checkout");

  formulario?.addEventListener("input", actualizarResumen);

  document
    .querySelectorAll('input[name="envio"], input[name="pago"]')
    .forEach((radio) => {
      radio.addEventListener("change", actualizarResumen);
    });

  document
    .getElementById("confirmar-pedido")
    ?.addEventListener("click", confirmarPedido);
});

async function cargarDireccionesGuardadas() {
  const contenedor = document.getElementById("direcciones-guardadas");

  if (!contenedor) return;

  try {
    const sesion = await usuarioService.obtenerSesion();
    const direcciones = await direccionService.obtenerDirecciones(sesion.id);

    contenedor.innerHTML = "";

    if (direcciones.length === 0) {
      contenedor.innerHTML = `
                <p class="subtle">
                    No tienes direcciones guardadas. Completa el formulario para registrar una.
                </p>
            `;
      return;
    }

    contenedor.innerHTML = `
            <h3>Mis direcciones guardadas</h3>
            <div id="lista-direcciones-checkout"></div>
        `;

    const lista = document.getElementById("lista-direcciones-checkout");

    direcciones.forEach((direccion) => {
      const elemento = document.createElement("label");

      elemento.className = "choice";
      elemento.innerHTML = `
                <input type="radio" name="direccion-guardada" value="${direccion.id}">
                <strong>${direccion.nombre_receptor}</strong>
                <span>${direccion.calle} ${direccion.numero}, ${direccion.colonia}, ${direccion.ciudad}</span>
            `;

      lista.appendChild(elemento);
    });

    lista.addEventListener("change", (evento) => {
      const idDireccion = Number(evento.target.value);

      const direccion = direcciones.find((item) => item.id === idDireccion);

      if (!direccion) return;

      document.querySelector('[name="nombrecompleto"]').value =
        direccion.nombre_receptor || "";
      document.querySelector('[name="telfono"]').value =
        direccion.telefono || "";
      document.querySelector('[name="direccin"]').value = direccion.calle || "";
      document.querySelector('[name="numero"]').value = direccion.numero || "";
      document.querySelector('[name="colonia"]').value =
        direccion.colonia || "";
      document.querySelector('[name="ciudad"]').value = direccion.ciudad || "";
      document.querySelector('[name="estado"]').value = direccion.estado || "";
      document.querySelector('[name="cdigopostal"]').value =
        direccion.codigo_postal || "";
      document.querySelector('[name="referencias"]').value =
        direccion.referencias || "";

      actualizarResumen();
    });
  } catch (error) {
    console.error("Error al cargar direcciones:", error);
    mostrarAlerta("No se pudieron cargar las direcciones guardadas.", "error");
  }
}
