document.addEventListener("DOMContentLoaded", async () => {
  try {
    const sesion = await usuarioService.obtenerSesion();

    if (!sesion) {
      window.location.href = "login.html";
      return;
    }

    await cargarInformacionPersonal(sesion);
    await cargarMisPedidos(sesion);
    await cargarDirecciones(sesion);
  } catch (error) {
    console.error("Error al cargar la cuenta:", error);
    mostrarAlerta("No se pudo cargar tu cuenta.", "error");
  }
});

async function cargarInformacionPersonal(sesion) {
  const nombre = document.querySelector('input[name="nombrecompleto"]');
  const correo = document.querySelector('input[name="correoelectrnico"]');
  const telefono = document.querySelector('input[name="telfono"]');
  const formulario = document.querySelector(".form-grid-static");

  const usuario = await usuarioService.obtenerUsuario(sesion.id);

  if (nombre) nombre.value = usuario.nombre || "";
  if (correo) correo.value = usuario.correo || "";
  if (telefono) telefono.value = usuario.telefono || "";

  if (!formulario) return;

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    try {
      await usuarioService.actualizarUsuario({
        ...usuario,
        nombre: nombre.value.trim(),
        telefono: telefono.value.trim(),
      });

      mostrarAlerta("Cambios guardados correctamente.", "exito");
    } catch (error) {
      mostrarAlerta(error.message, "error");
    }
  });
}

async function cargarMisPedidos(sesion) {
  const contenedor = document.getElementById("lista-pedidos");

  if (!contenedor) return;

  const pedidos = await pedidoService.obtenerPedidosUsuario(sesion.id);

  contenedor.innerHTML = "";

  if (pedidos.length === 0) {
    contenedor.innerHTML = `
            <div class="empty-state">
                <h3>Sin pedidos todavía</h3>
                <p>Cuando realices una compra aparecerá aquí.</p>
            </div>
        `;
    return;
  }

  pedidos.forEach((pedido) => {
    const elemento = document.createElement("article");

    elemento.className = "pedido-card";

    elemento.innerHTML = `
            <h3>Pedido #${pedido.id}</h3>
            <p>Fecha: ${new Date(pedido.fecha_pedido).toLocaleDateString("es-MX")}</p>
            <p>Estado: ${pedido.estado}</p>
            <p>Total: ${formatoMoneda(pedido.total)}</p>
            <h4>Productos</h4>
            <ul>
                ${pedido.detalles
                  .map(
                    (item) => `
                    <li>${item.nombre} × ${item.cantidad}</li>
                `,
                  )
                  .join("")}
            </ul>
        `;

    contenedor.appendChild(elemento);
  });
}

function formatoMoneda(cantidad) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(cantidad);
}

const botonCerrarSesion = document.getElementById("cerrar-sesion");

if (botonCerrarSesion) {
  botonCerrarSesion.addEventListener("click", async (evento) => {
    evento.preventDefault();

    await usuarioService.cerrarSesion();

    window.location.href = "../index.html";
  });
}

async function cargarDirecciones(sesion) {
  const contenedor = document.getElementById("lista-direcciones");

  if (!contenedor) return;

  try {
    const direcciones = await direccionService.obtenerDirecciones(sesion.id);

    contenedor.innerHTML = "";

    if (direcciones.length === 0) {
      contenedor.innerHTML = `
                <div class="empty-space">
                    <div>
                        <strong>Sin direcciones todavía</strong>
                        <p>Cuando registres una dirección aparecerá aquí.</p>
                    </div>
                </div>
            `;
      return;
    }

    direcciones.forEach((direccion) => {
      const tarjeta = document.createElement("article");
      tarjeta.className = "pedido-card";

      const titulo = document.createElement("h3");
      titulo.textContent = direccion.nombre_receptor;

      const detalles = document.createElement("p");
      detalles.textContent = `${direccion.calle} ${direccion.numero}, ${direccion.colonia}, ${direccion.ciudad}, ${direccion.estado}, C.P. ${direccion.codigo_postal}`;

      const telefono = document.createElement("p");
      telefono.textContent = `Teléfono: ${direccion.telefono}`;

      const botonEditar = document.createElement("button");
      botonEditar.type = "button";
      botonEditar.className = "btn btn-outline";
      botonEditar.textContent = "Editar";
      botonEditar.dataset.editarDireccion = direccion.id;

      const botonEliminar = document.createElement("button");
      botonEliminar.type = "button";
      botonEliminar.className = "btn btn-outline";
      botonEliminar.textContent = "Eliminar";
      botonEliminar.dataset.eliminarDireccion = direccion.id;

      tarjeta.append(titulo, detalles, telefono, botonEditar, botonEliminar);

      contenedor.appendChild(tarjeta);
    });
  } catch (error) {
    console.error("Error al cargar direcciones:", error);
    mostrarAlerta("No se pudieron cargar tus direcciones.", "error");
  }
}

const botonAgregarDireccion = document.getElementById("agregar-direccion");
const formularioDireccion = document.getElementById("formulario-direccion");

if (botonAgregarDireccion && formularioDireccion) {
  botonAgregarDireccion.addEventListener("click", () => {
    const estabaOculto = formularioDireccion.hidden;

    formularioDireccion.hidden = !formularioDireccion.hidden;

    if (estabaOculto) {
      formularioNuevaDireccion.reset();
      delete formularioNuevaDireccion.dataset.direccionId;

      const botonGuardar = formularioNuevaDireccion.querySelector(
        'button[type="submit"]',
      );

      botonGuardar.textContent = "Guardar dirección";
    }
  });
}

const formularioNuevaDireccion = document.getElementById("form-direccion");

if (formularioNuevaDireccion) {
  formularioNuevaDireccion.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    try {
      const datos = Object.fromEntries(new FormData(formularioNuevaDireccion));

      const idDireccion = formularioNuevaDireccion.dataset.direccionId;

      if (idDireccion) {
        datos.id = Number(idDireccion);
        await direccionService.actualizarDireccion(datos);
      } else {
        await direccionService.agregarDireccion(datos);
      }

      mostrarAlerta("Dirección guardada correctamente.", "exito");

      formularioNuevaDireccion.reset();
      formularioDireccion.hidden = true;

      delete formularioNuevaDireccion.dataset.direccionId;

      const botonGuardar = formularioNuevaDireccion.querySelector(
        'button[type="submit"]',
      );
      botonGuardar.textContent = "Guardar dirección";

      const sesion = await usuarioService.obtenerSesion();
      await cargarDirecciones(sesion);
    } catch (error) {
      mostrarAlerta(error.message, "error");
    }
  });
}

document
  .getElementById("lista-direcciones")
  ?.addEventListener("click", async (evento) => {
    const boton = evento.target.closest("[data-editar-direccion]");

    if (!boton) return;

    const id = Number(boton.dataset.editarDireccion);

    try {
      const direccion = await direccionService.obtenerDireccion(id);

      const formularioEdicion = document.getElementById("form-direccion");

      formularioEdicion.dataset.direccionId = id;

      const botonGuardar = formularioEdicion.querySelector(
        'button[type="submit"]',
      );
      botonGuardar.textContent = "Guardar cambios";

      const formulario = document.getElementById("formulario-direccion");
      const campos = document.getElementById("form-direccion");

      formulario.hidden = false;

      Object.entries(direccion).forEach(([campo, valor]) => {
        const input = campos.elements[campo];

        if (input) {
          input.value = valor;
        }
      });
    } catch (error) {
      mostrarAlerta(error.message, "error");
    }
  });

document
  .getElementById("lista-direcciones")
  ?.addEventListener("click", async (evento) => {
    const boton = evento.target.closest("[data-eliminar-direccion]");

    if (!boton) return;

    const id = Number(boton.dataset.eliminarDireccion);

    const confirmar = confirm(
      "¿Estás seguro de que deseas eliminar esta dirección?",
    );

    if (!confirmar) return;

    try {
      await direccionService.eliminarDireccion(id);

      mostrarAlerta("Dirección eliminada correctamente.", "exito");

      const sesion = await usuarioService.obtenerSesion();
      await cargarDirecciones(sesion);
    } catch (error) {
      mostrarAlerta(error.message, "error");
    }
  });
