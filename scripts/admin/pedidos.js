const NOMBRES_ESTADO = {
    PENDIENTE: "Pendiente",
    PROCESANDO: "En proceso",
    ENVIADO: "Enviado",
    ENTREGADO: "Entregado",
    CANCELADO: "Cancelado"
};

const CLASES_ESTADO = {
    PENDIENTE: "status-warning",
    PROCESANDO: "status-warning",
    ENVIADO: "status-success",
    ENTREGADO: "status-success",
    CANCELADO: "status-danger"
};

// Mismas reglas que el backend; el servidor vuelve a validarlas.
const TRANSICIONES = {
    PENDIENTE: ["CANCELADO"],
    PROCESANDO: ["ENVIADO", "CANCELADO"],
    ENVIADO: ["ENTREGADO"],
    ENTREGADO: [],
    CANCELADO: []
};

let pedidos = [];

function formatoMoneda(cantidad) {
    return Number(cantidad || 0).toLocaleString("es-MX", {
        style: "currency",
        currency: "MXN"
    });
}

// SQLite guarda la fecha en UTC; se muestra en hora local.
function formatoFecha(texto) {
    if (!texto) return "—";

    return new Date(texto.replace(" ", "T") + "Z").toLocaleString("es-MX", {
        dateStyle: "short",
        timeStyle: "short"
    });
}

function crearEstado(estado) {
    const etiqueta = document.createElement("span");
    etiqueta.className = `admin-status ${CLASES_ESTADO[estado] || ""}`;
    etiqueta.textContent = NOMBRES_ESTADO[estado] || estado;
    return etiqueta;
}

function crearCelda(contenido) {
    const celda = document.createElement("td");

    if (contenido instanceof Node) {
        celda.appendChild(contenido);
    } else {
        celda.textContent = contenido ?? "—";
    }

    return celda;
}

function crearAcciones(pedido) {
    const contenedor = document.createElement("div");
    contenedor.className = "admin-actions";

    const botonDetalle = document.createElement("button");
    botonDetalle.type = "button";
    botonDetalle.className = "admin-button-secondary";
    botonDetalle.textContent = "Ver detalle";
    botonDetalle.addEventListener("click", () => abrirDetalle(pedido.id_pedido));
    contenedor.appendChild(botonDetalle);

    const siguientes = TRANSICIONES[pedido.estado] || [];

    if (siguientes.length > 0) {
        const select = document.createElement("select");
        select.className = "admin-select";

        const opcionVacia = document.createElement("option");
        opcionVacia.value = "";
        opcionVacia.textContent = "Cambiar estado";
        select.appendChild(opcionVacia);

        siguientes.forEach(estado => {
            const opcion = document.createElement("option");
            opcion.value = estado;
            opcion.textContent = estado === "CANCELADO" ? "Cancelar pedido" : NOMBRES_ESTADO[estado];
            select.appendChild(opcion);
        });

        select.addEventListener("change", () => cambiarEstado(pedido.id_pedido, select));
        contenedor.appendChild(select);
    }

    return contenedor;
}

function mostrarPedidos() {
    const tabla = document.getElementById("tabla-pedidos");
    const termino = document.getElementById("buscar-pedido").value.toLowerCase().trim();
    const estado = document.getElementById("filtrar-estado").value;

    const filtrados = pedidos.filter(pedido => {
        const texto = `#rh-${pedido.id_pedido} ${pedido.cliente} ${pedido.correo}`.toLowerCase();
        return texto.includes(termino) && (!estado || pedido.estado === estado);
    });

    tabla.innerHTML = "";

    if (filtrados.length === 0) {
        const fila = document.createElement("tr");
        const celda = crearCelda("No hay pedidos que coincidan.");
        celda.colSpan = 7;
        fila.appendChild(celda);
        tabla.appendChild(fila);
        return;
    }

    filtrados.forEach(pedido => {
        const fila = document.createElement("tr");

        fila.append(
            crearCelda(`#RH-${pedido.id_pedido}`),
            crearCelda(pedido.cliente),
            crearCelda(formatoFecha(pedido.fecha_pedido)),
            crearCelda(pedido.productos),
            crearCelda(formatoMoneda(pedido.total)),
            crearCelda(crearEstado(pedido.estado)),
            crearCelda(crearAcciones(pedido))
        );

        tabla.appendChild(fila);
    });
}

async function cargarPedidos() {
    try {
        pedidos = await api.get("/admin/pedidos");
        mostrarPedidos();
    } catch (error) {
        mostrarAlerta(error.message, "error");
    }
}

async function cambiarEstado(idPedido, select) {
    const nuevoEstado = select.value;

    if (!nuevoEstado) return;

    if (
        nuevoEstado === "CANCELADO" &&
        !confirm(`¿Cancelar el pedido #RH-${idPedido}? Se devolverá el inventario y el pago quedará reembolsado.`)
    ) {
        select.value = "";
        return;
    }

    try {
        await api.put(`/admin/pedidos/${idPedido}`, { estado: nuevoEstado });
        mostrarAlerta("Estado del pedido actualizado.", "exito");
    } catch (error) {
        mostrarAlerta(error.message, "error");
    }

    await cargarPedidos();
}

function agregarDato(contenedor, etiqueta, valor) {
    const parrafo = document.createElement("p");
    const titulo = document.createElement("strong");

    titulo.textContent = `${etiqueta}: `;
    parrafo.append(titulo, valor instanceof Node ? valor : String(valor ?? "—"));
    contenedor.appendChild(parrafo);
}

function crearTabla(encabezados, filas) {
    const contenedor = document.createElement("div");
    contenedor.className = "admin-table-wrap";

    const tabla = document.createElement("table");
    tabla.className = "admin-table";

    const encabezado = document.createElement("tr");
    encabezados.forEach(texto => {
        const celda = document.createElement("th");
        celda.textContent = texto;
        encabezado.appendChild(celda);
    });

    const thead = document.createElement("thead");
    thead.appendChild(encabezado);

    const tbody = document.createElement("tbody");
    filas.forEach(valores => {
        const fila = document.createElement("tr");
        valores.forEach(valor => fila.appendChild(crearCelda(valor)));
        tbody.appendChild(fila);
    });

    tabla.append(thead, tbody);
    contenedor.appendChild(tabla);

    return contenedor;
}

function crearSubtitulo(texto) {
    const subtitulo = document.createElement("h3");
    subtitulo.textContent = texto;
    subtitulo.style.margin = "20px 0 8px";
    return subtitulo;
}

async function abrirDetalle(idPedido) {
    const modal = document.getElementById("modal-pedido");
    const detalle = document.getElementById("detalle-pedido");

    try {
        const pedido = await api.get(`/admin/pedidos/${idPedido}`);

        document.getElementById("titulo-modal-pedido").textContent = `Pedido #RH-${pedido.id_pedido}`;
        detalle.innerHTML = "";

        agregarDato(detalle, "Cliente", pedido.cliente);
        agregarDato(detalle, "Correo", pedido.correo);
        agregarDato(detalle, "Fecha", formatoFecha(pedido.fecha_pedido));
        agregarDato(detalle, "Estado", crearEstado(pedido.estado));

        if (pedido.direccion) {
            const d = pedido.direccion;
            detalle.appendChild(crearSubtitulo("Dirección de entrega"));
            agregarDato(detalle, "Recibe", `${d.nombre_receptor} · ${d.telefono}`);
            agregarDato(detalle, "Dirección", `${d.calle} ${d.numero}, ${d.colonia}, ${d.ciudad}, ${d.estado}, C.P. ${d.codigo_postal}`);

            if (d.referencias) {
                agregarDato(detalle, "Referencias", d.referencias);
            }
        }

        detalle.appendChild(crearSubtitulo("Productos"));
        detalle.appendChild(crearTabla(
            ["Producto", "Cantidad", "Precio", "Subtotal"],
            pedido.productos.map(producto => [
                producto.nombre,
                producto.cantidad,
                formatoMoneda(producto.precio_unitario),
                formatoMoneda(producto.subtotal)
            ])
        ));

        agregarDato(detalle, "Subtotal", formatoMoneda(pedido.subtotal));
        agregarDato(detalle, "Envío", formatoMoneda(pedido.costo_envio));
        agregarDato(detalle, "Total", formatoMoneda(pedido.total));

        detalle.appendChild(crearSubtitulo("Pagos"));

        if (pedido.pagos.length === 0) {
            agregarDato(detalle, "Pago", "Sin pagos registrados");
        } else {
            detalle.appendChild(crearTabla(
                ["Pago", "Método", "Monto", "Estado", "Fecha", "Referencia"],
                pedido.pagos.map(pago => [
                    `#${pago.id_pago}`,
                    pago.metodo,
                    formatoMoneda(pago.monto),
                    pago.estado,
                    formatoFecha(pago.fecha_pago),
                    pago.referencia
                ])
            ));
        }

        modal.classList.add("active");
    } catch (error) {
        mostrarAlerta(error.message, "error");
    }
}

function cerrarDetalle() {
    document.getElementById("modal-pedido").classList.remove("active");
}

document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("modal-pedido");

    document.getElementById("buscar-pedido").addEventListener("input", mostrarPedidos);
    document.getElementById("filtrar-estado").addEventListener("change", mostrarPedidos);
    document.getElementById("cerrar-modal-pedido").addEventListener("click", cerrarDetalle);

    modal.addEventListener("click", evento => {
        if (evento.target === modal) cerrarDetalle();
    });

    cargarPedidos();
});