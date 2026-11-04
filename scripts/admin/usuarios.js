
async function cargarUsuarios() {
    const tabla = document.getElementById("tabla-usuarios");

    try {
        const usuarios = await usuarioService.obtenerUsuarios();
        const pedidos = await pedidoService.obtenerPedidos();
        const sesion = await usuarioService.obtenerSesion();

        tabla.innerHTML = usuarios.map(usuario => {
            const cantidadPedidos = pedidos.filter(
                pedido => pedido.id_usuario === usuario.id
            ).length;

            const activo = usuario.activo !== false;

            return `
        <tr>
          <td><strong>${usuario.nombre}</strong></td>
          <td>${usuario.correo}</td>
          <td>${cantidadPedidos}</td>
          <td>${usuario.rol || "CLIENTE"}</td>
          <td>
            <span class="admin-status ${activo ? "status-success" : "status-danger"}">
              ${activo ? "Activo" : "Inactivo"}
            </span>
          </td>
          <td class="admin-actions">
            <button
              type="button"
              class="admin-button-secondary btn-estado"
              data-id="${usuario.id}"
              ${sesion && sesion.id === usuario.id ? "disabled" : ""}
            >
              ${activo ? "Desactivar" : "Activar"}
            </button>
          </td>
        </tr>
      `;
        }).join("");

        if (usuarios.length === 0) {
            tabla.innerHTML = `
        <tr><td colspan="6">No hay usuarios registrados.</td></tr>
      `;
        }

    } catch (error) {
        console.error(error);
        mostrarAlerta(error.message, "error");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const tabla = document.getElementById("tabla-usuarios");
    const buscador = document.getElementById("buscar-usuario");
    const filtroRol = document.getElementById("filtrar-rol");

    cargarUsuarios();

    function aplicarFiltros() {
        const termino = buscador.value.toLowerCase().trim();
        const rol = filtroRol.value;

        tabla.querySelectorAll("tr").forEach(fila => {
            const texto = fila.textContent.toLowerCase();
            const coincideTexto = texto.includes(termino);

            const coincideRol =
                !rol || fila.children[3].textContent.trim() === rol;

            fila.style.display = coincideTexto && coincideRol ? "" : "none";
        });
    }

    buscador.addEventListener("input", aplicarFiltros);
    filtroRol.addEventListener("change", aplicarFiltros);

    tabla.addEventListener("click", async evento => {
        const boton = evento.target.closest(".btn-estado");

        if (!boton) return;

        const id = Number(boton.dataset.id);

        try {
            const usuario = await usuarioService.obtenerUsuario(id);

            usuario.activo = usuario.activo === false;

            await usuarioService.actualizarUsuario(usuario);

            await cargarUsuarios();
            aplicarFiltros();

            mostrarAlerta(
                usuario.activo
                    ? "Usuario activado correctamente."
                    : "Usuario desactivado correctamente.",
                "exito"
            );

        } catch (error) {
            mostrarAlerta(error.message, "error");
        }
    });
});
