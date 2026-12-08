let usuarios = [];

function obtenerIdSesion() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_SESION))?.id;
    } catch {
        return null;
    }
}

function formatoMoneda(cantidad) {
    return Number(cantidad || 0).toLocaleString("es-MX", {
        style: "currency",
        currency: "MXN"
    });
}

// SQLite guarda la fecha en UTC; se muestra en hora local.
function formatoFecha(texto) {
    if (!texto) return "—";

    return new Date(texto.replace(" ", "T") + "Z").toLocaleDateString("es-MX");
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

function crearEstado(activo) {
    const etiqueta = document.createElement("span");
    etiqueta.className = `admin-status ${activo ? "status-success" : "status-danger"}`;
    etiqueta.textContent = activo ? "Activo" : "Inactivo";
    return etiqueta;
}

function crearBoton(texto, accion, deshabilitado = false) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "admin-button-secondary";
    boton.textContent = texto;
    boton.disabled = deshabilitado;
    boton.addEventListener("click", accion);
    return boton;
}

function crearSelectorRol(usuario, esYo) {
    const select = document.createElement("select");
    select.className = "admin-select";
    select.disabled = esYo;

    [["CLIENTE", "Cliente"], ["ADMIN", "Administrador"]].forEach(([valor, texto]) => {
        const opcion = document.createElement("option");
        opcion.value = valor;
        opcion.textContent = texto;
        opcion.selected = usuario.rol === valor;
        select.appendChild(opcion);
    });

    select.addEventListener("change", () => {
        actualizarUsuario(usuario.id_usuario, { rol: select.value }, `¿Cambiar el rol de ${usuario.correo} a ${select.value}?`);
    });

    return select;
}

function mostrarUsuarios() {
    const tabla = document.getElementById("tabla-usuarios");
    const termino = document.getElementById("buscar-usuario").value.toLowerCase().trim();
    const rol = document.getElementById("filtrar-rol").value;
    const idSesion = obtenerIdSesion();

    const filtrados = usuarios.filter(usuario => {
        const texto = `${usuario.nombre} ${usuario.apellido} ${usuario.correo}`.toLowerCase();
        return texto.includes(termino) && (!rol || usuario.rol === rol);
    });

    tabla.innerHTML = "";

    if (filtrados.length === 0) {
        const fila = document.createElement("tr");
        const celda = crearCelda("No hay usuarios que coincidan.");
        celda.colSpan = 7;
        fila.appendChild(celda);
        tabla.appendChild(fila);
        return;
    }

    filtrados.forEach(usuario => {
        const esYo = usuario.id_usuario === idSesion;
        const fila = document.createElement("tr");

        const acciones = document.createElement("div");
        acciones.className = "admin-actions";
        acciones.append(
            crearBoton("Ver detalle", () => abrirDetalle(usuario.id_usuario)),
            crearBoton(
                usuario.activo ? "Desactivar" : "Activar",
                () => actualizarUsuario(
                    usuario.id_usuario,
                    { activo: !usuario.activo },
                    usuario.activo
                        ? `¿Desactivar la cuenta de ${usuario.correo}? No podrá iniciar sesión.`
                        : null
                ),
                esYo
            )
        );

        fila.append(
            crearCelda(`${usuario.nombre} ${usuario.apellido}${esYo ? " (tú)" : ""}`),
            crearCelda(usuario.correo),
            crearCelda(usuario.pedidos),
            crearCelda(formatoMoneda(usuario.total_comprado)),
            crearCelda(crearSelectorRol(usuario, esYo)),
            crearCelda(crearEstado(usuario.activo === 1)),
            crearCelda(acciones)
        );

        tabla.appendChild(fila);
    });
}

async function cargarUsuarios() {
    try {
        usuarios = await api.get("/admin/usuarios");
        mostrarUsuarios();
    } catch (error) {
        mostrarAlerta(error.message, "error");
    }
}

async function actualizarUsuario(idUsuario, datos, confirmacion) {
    if (confirmacion && !confirm(confirmacion)) {
        mostrarUsuarios();
        return;
    }

    try {
        await api.put(`/admin/usuarios/${idUsuario}`, datos);
        mostrarAlerta("Usuario actualizado.", "exito");
    } catch (error) {
        mostrarAlerta(error.message, "error");
    }

    await cargarUsuarios();
}

function agregarDato(contenedor, etiqueta, valor) {
    const parrafo = document.createElement("p");
    const titulo = document.createElement("strong");

    titulo.textContent = `${etiqueta}: `;
    parrafo.append(titulo, valor instanceof Node ? valor : String(valor ?? "—"));
    contenedor.appendChild(parrafo);
}

function crearSubtitulo(texto) {
    const subtitulo = document.createElement("h3");
    subtitulo.textContent = texto;
    subtitulo.style.margin = "20px 0 8px";
    return subtitulo;
}

async function abrirDetalle(idUsuario) {
    const detalle = document.getElementById("detalle-usuario");

    try {
        const usuario = await api.get(`/admin/usuarios/${idUsuario}`);

        document.getElementById("titulo-modal-usuario").textContent = `${usuario.nombre} ${usuario.apellido}`;
        detalle.innerHTML = "";

        agregarDato(detalle, "Correo", usuario.correo);
        agregarDato(detalle, "Teléfono", usuario.telefono || "—");
        agregarDato(detalle, "Rol", usuario.rol === "ADMIN" ? "Administrador" : "Cliente");
        agregarDato(detalle, "Estado", crearEstado(usuario.activo === 1));
        agregarDato(detalle, "Registrado", formatoFecha(usuario.fecha_registro));
        agregarDato(detalle, "Pedidos", usuario.pedidos);
        agregarDato(detalle, "Total comprado", formatoMoneda(usuario.total_comprado));

        detalle.appendChild(crearSubtitulo("Direcciones"));

        if (usuario.direcciones.length === 0) {
            agregarDato(detalle, "Direcciones", "Sin direcciones guardadas");
        } else {
            usuario.direcciones.forEach(d => {
                agregarDato(
                    detalle,
                    d.es_principal ? "Principal" : "Dirección",
                    `${d.calle} ${d.numero}, ${d.colonia}, ${d.ciudad}, ${d.estado}, C.P. ${d.codigo_postal}`
                );
            });
        }

        detalle.appendChild(crearSubtitulo("Últimos pedidos"));

        if (usuario.ultimos_pedidos.length === 0) {
            agregarDato(detalle, "Pedidos", "Sin pedidos");
        } else {
            usuario.ultimos_pedidos.forEach(pedido => {
                agregarDato(
                    detalle,
                    `#RH-${pedido.id_pedido}`,
                    `${formatoFecha(pedido.fecha_pedido)} · ${pedido.estado} · ${formatoMoneda(pedido.total)}`
                );
            });
        }

        document.getElementById("modal-usuario").classList.add("active");
    } catch (error) {
        mostrarAlerta(error.message, "error");
    }
}

function cerrarDetalle() {
    document.getElementById("modal-usuario").classList.remove("active");
}

document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("modal-usuario");

    document.getElementById("buscar-usuario").addEventListener("input", mostrarUsuarios);
    document.getElementById("filtrar-rol").addEventListener("change", mostrarUsuarios);
    document.getElementById("cerrar-modal-usuario").addEventListener("click", cerrarDetalle);

    modal.addEventListener("click", evento => {
        if (evento.target === modal) cerrarDetalle();
    });

    cargarUsuarios();
});