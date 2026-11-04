
function obtenerNombreCliente(idUsuario) {
    const usuarios = JSON.parse(localStorage.getItem("rollhaven_usuarios")) || [];
    const usuario = usuarios.find(u => u.id === idUsuario);

    return usuario ? usuario.nombre : "Usuario desconocido";
}

function formatoEstado(estado) {
    const nombres = {
        PENDIENTE: "Pendiente",
        PROCESANDO: "En proceso",
        ENVIADO: "Enviado",
        ENTREGADO: "Entregado",
        CANCELADO: "Cancelado"
    };

    const clases = {
        PENDIENTE: "status-warning",
        PROCESANDO: "status-warning",
        ENVIADO: "status-success",
        ENTREGADO: "status-success",
        CANCELADO: "status-danger"
    };

    return `<span class="admin-status ${clases[estado] || ""}">
    ${nombres[estado] || estado}
  </span>`;
}

async function cargarPedidos() {
    const tabla = document.getElementById("tabla-pedidos");

    try {
        const pedidos = await pedidoService.obtenerPedidos();

        if (pedidos.length === 0) {
            tabla.innerHTML = `
        <tr><td colspan="7">Todavía no hay pedidos registrados.</td></tr>
      `;
            return;
        }

        tabla.innerHTML = pedidos.map(pedido => {
            const cantidad = pedido.detalles.reduce(
                (total, detalle) => total + detalle.cantidad, 0
            );

            const fecha = new Date(pedido.fecha_pedido).toLocaleDateString("es-MX");

            return `
        <tr>
          <td>#RH-${pedido.id}</td>
          <td>${obtenerNombreCliente(pedido.id_usuario)}</td>
          <td>${fecha}</td>
          <td>${cantidad}</td>
          <td>$${Number(pedido.total).toFixed(2)}</td>
          <td>${formatoEstado(pedido.estado)}</td>
          <td class="admin-actions">
            <select class="admin-select cambiar-estado" data-id="${pedido.id}">
              <option value="">Cambiar estado</option>
              <option value="PENDIENTE">Pendiente</option>
              <option value="PROCESANDO">En proceso</option>
              <option value="ENVIADO">Enviado</option>
              <option value="ENTREGADO">Entregado</option>
              <option value="CANCELADO">Cancelar</option>
            </select>
          </td>
        </tr>
      `;
        }).join("");

    } catch (error) {
        console.error(error);
        mostrarAlerta(error.message, "error");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const tabla = document.getElementById("tabla-pedidos");
    const buscador = document.getElementById("buscar-pedido");
    const filtro = document.getElementById("filtrar-estado");

    cargarPedidos();

    function aplicarFiltros() {
        const termino = buscador.value.toLowerCase().trim();
        const estado = filtro.value;

        tabla.querySelectorAll("tr").forEach(fila => {
            const texto = fila.textContent.toLowerCase();
            const coincideTexto = texto.includes(termino);

            const estadoFila = fila.querySelector(".admin-status")?.textContent
                .trim().toUpperCase();

            const estados = {
                "PENDIENTE": "PENDIENTE",
                "EN PROCESO": "PROCESANDO",
                "ENVIADO": "ENVIADO",
                "ENTREGADO": "ENTREGADO",
                "CANCELADO": "CANCELADO"
            };

            const coincideEstado = !estado || estados[estadoFila] === estado;

            fila.style.display = coincideTexto && coincideEstado ? "" : "none";
        });
    }

    buscador.addEventListener("input", aplicarFiltros);
    filtro.addEventListener("change", aplicarFiltros);

    tabla.addEventListener("change", async evento => {
        if (!evento.target.classList.contains("cambiar-estado")) return;

        const id = Number(evento.target.dataset.id);
        const nuevoEstado = evento.target.value;

        if (!nuevoEstado) return;

        if (nuevoEstado === "CANCELADO") {
            const pedidos = await pedidoService.obtenerPedidos();
            const pedido = pedidos.find(p => p.id === id);

            if (pedido && !["PENDIENTE", "PROCESANDO"].includes(pedido.estado)) {
                mostrarAlerta("No se puede cancelar un pedido enviado o entregado.", "error");
                evento.target.value = "";
                return;
            }

            if (!confirm("¿Seguro que deseas cancelar este pedido? Se restaurará el inventario.")) {
                evento.target.value = "";
                return;
            }
        }

        try {
            await pedidoService.actualizarEstado(id, nuevoEstado);

            mostrarAlerta("Estado del pedido actualizado.", "exito");

            await cargarPedidos();
            aplicarFiltros();

        } catch (error) {
            mostrarAlerta(error.message, "error");
            await cargarPedidos();
        }
    });
});
