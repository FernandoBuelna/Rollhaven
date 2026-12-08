function formatoMoneda(cantidad) {
    return Number(cantidad || 0).toLocaleString("es-MX", {
        style: "currency",
        currency: "MXN"
    });
}

// SQLite guarda la fecha en UTC; se muestra en hora local.
function formatoFecha(texto) {
    return new Date(texto.replace(" ", "T") + "Z").toLocaleString("es-MX", {
        dateStyle: "short",
        timeStyle: "short"
    });
}

function mostrarMensajeTabla(tabla, mensaje) {
    tabla.innerHTML = "";

    const fila = document.createElement("tr");
    const celda = document.createElement("td");

    celda.colSpan = 5;
    celda.textContent = mensaje;
    fila.appendChild(celda);
    tabla.appendChild(fila);
}

async function cargarDashboard() {
    const tabla = document.getElementById("tabla-recientes");

    try {
        const resumen = await api.get("/admin/resumen");

        document.getElementById("total-ventas").textContent = formatoMoneda(resumen.ventas);
        document.getElementById("total-pedidos").textContent = resumen.pedidos;
        document.getElementById("total-productos").textContent = resumen.productos;
        document.getElementById("total-usuarios").textContent = resumen.usuarios;

        if (resumen.recientes.length === 0) {
            mostrarMensajeTabla(tabla, "Todavía no hay pedidos registrados.");
            return;
        }

        tabla.innerHTML = "";

        resumen.recientes.forEach(pedido => {
            const fila = document.createElement("tr");
            const valores = [
                `#RH-${pedido.id_pedido}`,
                pedido.cliente,
                formatoFecha(pedido.fecha_pedido),
                formatoMoneda(pedido.total),
                pedido.estado
            ];

            valores.forEach(valor => {
                const celda = document.createElement("td");
                celda.textContent = valor;
                fila.appendChild(celda);
            });

            tabla.appendChild(fila);
        });
    } catch (error) {
        console.error("Error al cargar el dashboard:", error);
        mostrarMensajeTabla(tabla, "No se pudo cargar el resumen.");
    }
}

document.addEventListener("DOMContentLoaded", cargarDashboard);