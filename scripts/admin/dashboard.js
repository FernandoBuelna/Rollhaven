
async function cargarDashboard() {
    const [productos, usuarios, pedidos] = await Promise.all([
        productoRepository.obtenerTodos(),
        usuarioRepository.obtenerTodos(),
        pedidoRepository.obtenerTodos()
    ]);

    const ventas = pedidos
        .filter(pedido => pedido.estado !== "CANCELADO")
        .reduce((total, pedido) => total + Number(pedido.total), 0);

    document.getElementById("total-ventas").textContent =
        ventas.toLocaleString("es-MX", {
            style: "currency",
            currency: "MXN"
        });

    document.getElementById("total-pedidos").textContent = pedidos.length;
    document.getElementById("total-productos").textContent = productos.length;
    document.getElementById("total-usuarios").textContent = usuarios.length;

    const tabla = document.getElementById("tabla-recientes");

    const recientes = [...pedidos]
        .sort((a, b) => new Date(b.fecha_pedido) - new Date(a.fecha_pedido))
        .slice(0, 5);

    if (recientes.length === 0) {
        tabla.innerHTML = `
      <tr><td colspan="5">Todavía no hay pedidos registrados.</td></tr>
    `;
        return;
    }

    tabla.innerHTML = recientes.map(pedido => {
        const usuario = usuarios.find(u => u.id === pedido.id_usuario);

        return `
      <tr>
        <td>#RH-${pedido.id}</td>
        <td>${usuario ? usuario.nombre : "Usuario desconocido"}</td>
        <td>${new Date(pedido.fecha_pedido).toLocaleDateString("es-MX")}</td>
        <td>$${Number(pedido.total).toFixed(2)}</td>
        <td>${pedido.estado}</td>
      </tr>
    `;
    }).join("");
}

document.addEventListener("DOMContentLoaded", cargarDashboard);
