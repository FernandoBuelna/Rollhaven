document.addEventListener("DOMContentLoaded", iniciarCuenta);

async function iniciarCuenta() {
    const token = localStorage.getItem("rollhaven_token");
    const sesion = await usuarioService.obtenerSesion();

    if (!token || !sesion) {
        window.location.href = "login.html";
        return;
    }

    try {
        // Verifico la sesion y obtengo la informacion actual del usuario.
        await cargarInformacionPersonal();

        // Cargo los pedidos y las direcciones al mismo tiempo.
        await Promise.all([
            cargarMisPedidos(),
            cargarDirecciones()
        ]);

        configurarFormularioPerfil();
        configurarFormularioDireccion();
        configurarBotonAgregarDireccion();
        configurarAccionesDirecciones();
        configurarCerrarSesion();

    } catch (error) {
        console.error("Error al iniciar Mi cuenta:", error);

        if (!localStorage.getItem("rollhaven_token")) {
            localStorage.removeItem("rollhaven_sesion");
            window.location.href = "login.html";
            return;
        }

        mostrarAlerta(
            "No se pudo cargar tu cuenta. Intenta nuevamente.",
            "error"
        );
    }
}

async function cargarInformacionPersonal() {
    const formulario = document.getElementById("form-perfil");

    if (!formulario) return;

    const usuario = await usuarioService.obtenerUsuario();

    formulario.elements.nombre.value = usuario.nombre || "";
    formulario.elements.apellido.value = usuario.apellido || "";
    formulario.elements.correo.value = usuario.correo || "";
    formulario.elements.telefono.value = usuario.telefono || "";
}

function configurarFormularioPerfil() {
    const formulario = document.getElementById("form-perfil");

    if (!formulario) return;

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        try {
            const datos = {
                nombre: formulario.elements.nombre.value.trim(),
                apellido: formulario.elements.apellido.value.trim(),
                telefono: formulario.elements.telefono.value.trim()
            };

            if (!datos.nombre || !datos.apellido) {
                throw new Error(
                    "El nombre y el apellido son obligatorios."
                );
            }

            await usuarioService.actualizarUsuario(datos);

            mostrarAlerta(
                "Informacion personal actualizada correctamente.",
                "exito"
            );

        } catch (error) {
            console.error("Error al actualizar perfil:", error);
            mostrarAlerta(error.message, "error");
        }
    });
}

async function cargarMisPedidos() {
    const contenedor = document.getElementById("lista-pedidos");

    if (!contenedor) return;

    try {
        const pedidos = await pedidoService.obtenerPedidosUsuario();

        contenedor.innerHTML = "";

        if (!pedidos || pedidos.length === 0) {
            mostrarEstadoVacio(
                contenedor,
                "Sin pedidos todavia",
                "Cuando realices una compra aparecera aqui."
            );
            return;
        }

        // Obtengo los detalles completos de cada pedido.
        const pedidosCompletos = await Promise.all(
            pedidos.map(async (pedido) => {
                const id = pedido.id_pedido ?? pedido.id;

                try {
                    return await pedidoService.obtenerPedido(id);
                } catch (error) {
                    console.error(
                        `No se pudieron cargar los detalles del pedido ${id}:`,
                        error
                    );

                    return pedido;
                }
            })
        );

        pedidosCompletos.forEach(pedido => {
            const tarjeta = document.createElement("article");
            tarjeta.className = "pedido-card";

            const id = pedido.id_pedido ?? pedido.id;

            const titulo = document.createElement("h3");
            titulo.textContent = `Pedido #${id}`;

            const fecha = document.createElement("p");
            fecha.textContent =
                `Fecha: ${pedido.fecha_pedido
                    ? new Date(
                        pedido.fecha_pedido.replace(" ", "T") + "Z"
                    ).toLocaleDateString("es-MX")
                    : "No disponible"}`;

            const estado = document.createElement("p");
            estado.textContent = `Estado: ${pedido.estado || "Pendiente"}`;

            const total = document.createElement("p");
            total.textContent =
                `Total: ${formatoMoneda(pedido.total || 0)}`;

            const subtitulo = document.createElement("h4");
            subtitulo.textContent = "Productos";

            const lista = document.createElement("ul");

            const productos = pedido.productos || pedido.detalles || [];

            if (productos.length === 0) {
                const elemento = document.createElement("li");
                elemento.textContent = "No hay detalles disponibles.";
                lista.appendChild(elemento);
            } else {
                productos.forEach(producto => {
                    const elemento = document.createElement("li");

                    elemento.textContent =
                        `${producto.nombre} × ${producto.cantidad}`;

                    lista.appendChild(elemento);
                });
            }

            tarjeta.append(
                titulo,
                fecha,
                estado,
                total,
                subtitulo,
                lista
            );

            contenedor.appendChild(tarjeta);
        });

    } catch (error) {
        console.error("Error al cargar pedidos:", error);

        mostrarEstadoVacio(
            contenedor,
            "No se pudieron cargar los pedidos",
            "Intenta nuevamente mas tarde."
        );
    }
}

async function cargarDirecciones() {
    const contenedor = document.getElementById("lista-direcciones");

    if (!contenedor) return;

    try {
        const direcciones =
            await direccionService.obtenerDirecciones();

        contenedor.innerHTML = "";

        if (direcciones.length === 0) {
            mostrarEstadoVacio(
                contenedor,
                "Sin direcciones todavia",
                "Cuando registres una direccion aparecera aqui."
            );
            return;
        }

        direcciones.forEach(direccion => {
            const tarjeta = document.createElement("article");
            tarjeta.className = "pedido-card";
            tarjeta.dataset.direccionId = direccion.id;

            const titulo = document.createElement("h3");
            titulo.textContent = direccion.nombre_receptor;

            if (direccion.es_principal) {
                titulo.textContent += " (Principal)";
            }

            const detalles = document.createElement("p");

            detalles.textContent =
                `${direccion.calle} ${direccion.numero}, ` +
                `${direccion.colonia}, ${direccion.ciudad}, ` +
                `${direccion.estado}, C.P. ${direccion.codigo_postal}`;

            const telefono = document.createElement("p");
            telefono.textContent =
                `Telefono: ${direccion.telefono}`;

            const referencias = document.createElement("p");
            referencias.textContent =
                direccion.referencias
                    ? `Referencias: ${direccion.referencias}`
                    : "";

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

            tarjeta.append(
                titulo,
                detalles,
                telefono
            );

            if (direccion.referencias) {
                tarjeta.appendChild(referencias);
            }

            tarjeta.append(
                botonEditar,
                botonEliminar
            );

            if (!direccion.es_principal) {
                const botonPrincipal = document.createElement("button");

                botonPrincipal.type = "button";
                botonPrincipal.className = "btn btn-outline";
                botonPrincipal.textContent = "Marcar como principal";
                botonPrincipal.dataset.principalDireccion = direccion.id;

                tarjeta.appendChild(botonPrincipal);
            }

            contenedor.appendChild(tarjeta);
        });

    } catch (error) {
        console.error("Error al cargar direcciones:", error);

        mostrarEstadoVacio(
            contenedor,
            "No se pudieron cargar las direcciones",
            "Intenta nuevamente mas tarde."
        );
    }
}

function configurarBotonAgregarDireccion() {
    const boton = document.getElementById("agregar-direccion");
    const contenedor = document.getElementById("formulario-direccion");
    const formulario = document.getElementById("form-direccion");

    if (!boton || !contenedor || !formulario) return;

    boton.addEventListener("click", () => {
        const estabaOculto = contenedor.hidden;

        contenedor.hidden = !estabaOculto;

        if (estabaOculto) {
            formulario.reset();
            delete formulario.dataset.direccionId;

            contenedor.querySelector("h3").textContent =
                "Nueva direccion";

            formulario.querySelector(
                'button[type="submit"]'
            ).textContent = "Guardar direccion";
        }
    });
}

function configurarFormularioDireccion() {
    const formulario = document.getElementById("form-direccion");
    const contenedor = document.getElementById("formulario-direccion");

    if (!formulario || !contenedor) return;

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        try {
            const datos = Object.fromEntries(
                new FormData(formulario).entries()
            );

            datos.es_principal =
                formulario.elements.es_principal.checked;

            const id = formulario.dataset.direccionId;

            if (id) {
                await direccionService.actualizarDireccion({
                    ...datos,
                    id: Number(id)
                });

                mostrarAlerta(
                    "Direccion actualizada correctamente.",
                    "exito"
                );

            } else {
                await direccionService.agregarDireccion(datos);

                mostrarAlerta(
                    "Direccion registrada correctamente.",
                    "exito"
                );
            }

            formulario.reset();
            delete formulario.dataset.direccionId;

            contenedor.hidden = true;

            contenedor.querySelector("h3").textContent =
                "Nueva direccion";

            formulario.querySelector(
                'button[type="submit"]'
            ).textContent = "Guardar direccion";

            await cargarDirecciones();

        } catch (error) {
            console.error("Error al guardar direccion:", error);
            mostrarAlerta(error.message, "error");
        }
    });
}

function configurarAccionesDirecciones() {
    const contenedor = document.getElementById("lista-direcciones");

    if (!contenedor) return;

    contenedor.addEventListener("click", async (evento) => {
        const botonEditar = evento.target.closest(
            "[data-editar-direccion]"
        );

        const botonEliminar = evento.target.closest(
            "[data-eliminar-direccion]"
        );

        const botonPrincipal = evento.target.closest(
            "[data-principal-direccion]"
        );

        try {
            // EDITAR
            if (botonEditar) {
                const id = Number(
                    botonEditar.dataset.editarDireccion
                );

                const direccion =
                    await direccionService.obtenerDireccion(id);

                const formulario =
                    document.getElementById("form-direccion");

                const contenedorFormulario =
                    document.getElementById("formulario-direccion");

                const campos = [
                    "nombre_receptor",
                    "telefono",
                    "calle",
                    "numero",
                    "colonia",
                    "ciudad",
                    "estado",
                    "codigo_postal",
                    "referencias"
                ];

                // Coloco los datos actuales en el formulario para editarlos.
                campos.forEach(campo => {
                    formulario.elements[campo].value =
                        direccion[campo] || "";
                });

                formulario.elements.es_principal.checked =
                    direccion.es_principal;

                formulario.dataset.direccionId = id;

                contenedorFormulario.hidden = false;

                contenedorFormulario.querySelector("h3").textContent =
                    "Editar direccion";

                formulario.querySelector(
                    'button[type="submit"]'
                ).textContent = "Guardar cambios";

                contenedorFormulario.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });

                return;
            }

            // ELIMINAR
            if (botonEliminar) {
                const id = Number(
                    botonEliminar.dataset.eliminarDireccion
                );

                const confirmar = confirm(
                    "¿Estas seguro de que deseas eliminar esta direccion?"
                );

                if (!confirmar) return;

                await direccionService.eliminarDireccion(id);

                mostrarAlerta(
                    "Direccion eliminada correctamente.",
                    "exito"
                );

                await cargarDirecciones();
                return;
            }

            // MARCAR COMO PRINCIPAL
            if (botonPrincipal) {
                const id = Number(
                    botonPrincipal.dataset.principalDireccion
                );

                await direccionService.marcarPrincipal(id);

                mostrarAlerta(
                    "Direccion principal actualizada.",
                    "exito"
                );

                await cargarDirecciones();
            }

        } catch (error) {
            console.error("Error en accion de direccion:", error);
            mostrarAlerta(error.message, "error");
        }
    });
}

function configurarCerrarSesion() {
    const boton = document.getElementById("cerrar-sesion");

    if (!boton) return;

    boton.addEventListener("click", async (evento) => {
        evento.preventDefault();

        await usuarioService.cerrarSesion();

        window.location.href = "../index.html";
    });
}

function formatoMoneda(cantidad) {
    return new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN"
    }).format(Number(cantidad) || 0);
}

function mostrarEstadoVacio(contenedor, titulo, mensaje) {
    contenedor.innerHTML = "";

    const espacio = document.createElement("div");
    espacio.className = "empty-space";

    const contenido = document.createElement("div");

    const encabezado = document.createElement("strong");
    encabezado.textContent = titulo;

    const texto = document.createElement("p");
    texto.textContent = mensaje;

    contenido.append(encabezado, texto);
    espacio.appendChild(contenido);

    contenedor.appendChild(espacio);
}