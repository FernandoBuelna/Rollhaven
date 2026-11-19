let carritoCheckout = [];
let pedidoPendiente = null;
let clavePedidoPendiente = null;
let procesandoCompra = false;

const COSTOS_ENVIO = {
    estandar: 80,
    express: 150
};

function formatoMoneda(cantidad) {
    return new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN"
    }).format(Number(cantidad) || 0);
}

async function cargarCheckout() {
    try {
        const sesion = await usuarioService.obtenerSesion();

        if (!sesion) {
            mostrarAlerta("Debes iniciar sesion para comprar.", "error");
            return;
        }

        clavePedidoPendiente =
            `rollhaven_pedido_pendiente_${sesion.id}`;

        try {
            pedidoPendiente = JSON.parse(
                localStorage.getItem(clavePedidoPendiente)
            );
        } catch {
            pedidoPendiente = null;
            localStorage.removeItem(clavePedidoPendiente);
        }

        // Si quedo un pedido sin pagar, verifico su estado antes de crear otro.
        if (pedidoPendiente?.id) {
            const recuperado = await recuperarPedidoPendiente();

            if (recuperado) return;
        }

        carritoCheckout = await carritoService.obtenerCarrito();

        if (carritoCheckout.length === 0) {
            mostrarCarritoVacio();
            return;
        }

        mostrarProductosCheckout();
        cargarDatosUsuario(sesion);
        await cargarDireccionesGuardadas();
        actualizarResumen();

    } catch (error) {
        console.error("Error al cargar el checkout:", error);
        mostrarAlerta(
            error.message || "No se pudo cargar el checkout.",
            "error"
        );
    }
}

async function recuperarPedidoPendiente() {
    try {
        const pedido = await api.get(
            `/pedidos/${Number(pedidoPendiente.id)}`
        );

        if (!pedido || !pedido.id_pedido) {
            throw new Error("No se pudo recuperar el pedido pendiente.");
        }

        if (pedido.estado === "PROCESANDO") {
            const pagos = await pagoService.obtenerPagos();

            const pago = pagos.find(
                item => Number(item.id_pedido) === Number(pedido.id_pedido)
            );

            if (pago) {
                finalizarCompra(pedido, pago);
                return true;
            }

            throw new Error(
                "El pedido aparece procesado, pero no encontramos su pago."
            );
        }

        if (pedido.estado !== "PENDIENTE") {
            localStorage.removeItem(clavePedidoPendiente);
            pedidoPendiente = null;
            return false;
        }

        pedidoPendiente = {
            id: Number(pedido.id_pedido),
            total: Number(pedido.total)
        };

        localStorage.setItem(
            clavePedidoPendiente,
            JSON.stringify(pedidoPendiente)
        );

        carritoCheckout = pedido.productos.map(producto => ({
            id: Number(producto.id_producto),
            id_producto: Number(producto.id_producto),
            nombre: producto.nombre,
            cantidad: Number(producto.cantidad),
            precio: Number(producto.precio_unitario),
            subtotal: Number(producto.subtotal)
        }));

        mostrarProductosCheckout();

        actualizarResumenPendiente(pedido);

        const boton = document.getElementById("confirmar-pedido");
        boton.disabled = false;
        boton.textContent = `Reintentar pago del pedido #${pedido.id_pedido}`;

        mostrarAlerta(
            `Se recupero tu pedido #${pedido.id_pedido}. Puedes reintentar el pago.`,
            "info"
        );

        return true;

    } catch (error) {
        console.error("Error al recuperar el pedido:", error);

        mostrarAlerta(
            error.message || "No se pudo verificar el pedido pendiente.",
            "error"
        );

        return true;
    }
}

function mostrarCarritoVacio() {
    document.getElementById("checkout-productos").innerHTML = `
        <div class="empty-space">
            <div>
                <strong>Tu carrito esta vacio</strong>
                <p>Agrega productos antes de continuar.</p>
            </div>
        </div>
    `;

    document.getElementById("confirmar-pedido").disabled = true;
}

function mostrarProductosCheckout() {
    const contenedor = document.getElementById("checkout-productos");

    if (!contenedor) return;

    contenedor.innerHTML = "";

    carritoCheckout.forEach(producto => {
        const elemento = document.createElement("div");
        elemento.className = "checkout-producto";

        const nombre = document.createElement("strong");
        nombre.textContent = producto.nombre;

        const cantidad = document.createElement("span");
        cantidad.textContent =
            `${producto.cantidad} × ${formatoMoneda(producto.precio)}`;

        elemento.append(nombre, cantidad);
        contenedor.appendChild(elemento);
    });
}

function cargarDatosUsuario(sesion) {
    const nombre = document.querySelector('[name="nombrecompleto"]');
    const telefono = document.querySelector('[name="telfono"]');

    if (nombre) {
        nombre.value =
            `${sesion.nombre || ""} ${sesion.apellido || ""}`.trim();
    }

    if (telefono) {
        telefono.value = sesion.telefono || "";
    }
}

function obtenerSubtotal() {
    return carritoCheckout.reduce(
        (total, producto) => total + Number(producto.subtotal),
        0
    );
}

function obtenerCostoEnvio() {
    const seleccionado = document.querySelector(
        'input[name="envio"]:checked'
    );

    return seleccionado
        ? COSTOS_ENVIO[seleccionado.value] || 0
        : 0;
}

function actualizarResumen() {
    const subtotal = obtenerSubtotal();
    const costoEnvio = obtenerCostoEnvio();
    const total = subtotal + costoEnvio;

    document.getElementById("checkout-subtotal").textContent =
        formatoMoneda(subtotal);

    document.getElementById("checkout-envio").textContent =
        formatoMoneda(costoEnvio);

    document.getElementById("checkout-total").textContent =
        formatoMoneda(total);

    document.getElementById("resumen-total").textContent =
        formatoMoneda(total);

    actualizarConfirmacion();
}

function actualizarResumenPendiente(pedido) {
    document.getElementById("checkout-subtotal").textContent =
        formatoMoneda(pedido.subtotal);

    document.getElementById("checkout-envio").textContent =
        formatoMoneda(pedido.costo_envio);

    document.getElementById("checkout-total").textContent =
        formatoMoneda(pedido.total);

    document.getElementById("resumen-total").textContent =
        formatoMoneda(pedido.total);

    const direccion = document.getElementById("resumen-direccion");

    if (direccion && pedido.direccion) {
        const d = pedido.direccion;

        direccion.textContent =
            `${d.nombre_receptor} — ${d.calle} ${d.numero}, ${d.colonia}, ${d.ciudad}, ${d.estado}`;
    }
}

function actualizarConfirmacion() {
    const direccion = document.getElementById("resumen-direccion");
    const envio = document.getElementById("resumen-envio");
    const pago = document.getElementById("resumen-pago");

    const nombre = document.querySelector(
        '[name="nombrecompleto"]'
    )?.value.trim();

    const calle = document.querySelector(
        '[name="direccin"]'
    )?.value.trim();

    const numero = document.querySelector(
        '[name="numero"]'
    )?.value.trim();

    const colonia = document.querySelector(
        '[name="colonia"]'
    )?.value.trim();

    const ciudad = document.querySelector(
        '[name="ciudad"]'
    )?.value.trim();

    const estado = document.querySelector(
        '[name="estado"]'
    )?.value.trim();

    const cp = document.querySelector(
        '[name="cdigopostal"]'
    )?.value.trim();

    const envioSeleccionado = document.querySelector(
        'input[name="envio"]:checked'
    );

    const pagoSeleccionado = document.querySelector(
        'input[name="pago"]:checked'
    );

    if (direccion) {
        const partes = [
            calle,
            numero ? `N.º ${numero}` : "",
            colonia,
            ciudad,
            estado,
            cp ? `C.P. ${cp}` : ""
        ].filter(Boolean);

        direccion.textContent = partes.length
            ? `${nombre ? nombre + " — " : ""}${partes.join(", ")}`
            : "—";
    }

    if (envio) {
        envio.textContent = envioSeleccionado
            ? envioSeleccionado.value === "express"
                ? "Express"
                : "Estandar"
            : "—";
    }

    if (pago) {
        const nombresPago = {
            tarjeta: "Tarjeta",
            transferencia: "Transferencia",
            efectivo: "Efectivo"
        };

        pago.textContent = pagoSeleccionado
            ? nombresPago[pagoSeleccionado.value]
            : "—";
    }
}

async function cargarDireccionesGuardadas() {
    const contenedor = document.getElementById(
        "direcciones-guardadas"
    );

    if (!contenedor) return;

    try {
        const sesion = await usuarioService.obtenerSesion();

        const direcciones =
            await direccionService.obtenerDirecciones(sesion.id);

        contenedor.innerHTML = "";

        if (!Array.isArray(direcciones) || direcciones.length === 0) {
            contenedor.innerHTML = `
                <p class="subtle">
                    No tienes direcciones guardadas.
                    Completa el formulario para registrar una.
                </p>
            `;
            return;
        }

        contenedor.innerHTML = `
            <h3>Mis direcciones guardadas</h3>
            <div id="lista-direcciones-checkout"></div>
        `;

        const lista = document.getElementById(
            "lista-direcciones-checkout"
        );

        direcciones.forEach(direccion => {
            const elemento = document.createElement("label");
            elemento.className = "choice";

            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = "direccion-guardada";
            radio.value = direccion.id;

            const nombre = document.createElement("strong");
            nombre.textContent = direccion.nombre_receptor || "";

            const detalle = document.createElement("span");
            detalle.textContent =
                `${direccion.calle || ""} ${direccion.numero || ""}, ` +
                `${direccion.colonia || ""}, ${direccion.ciudad || ""}`;

            elemento.append(radio, nombre, detalle);
            lista.appendChild(elemento);
        });

        lista.addEventListener("change", evento => {
            if (evento.target.name !== "direccion-guardada") return;

            const idDireccion = Number(evento.target.value);

            const direccion = direcciones.find(
                item => Number(item.id) === idDireccion
            );

            if (!direccion) return;

            document.querySelector('[name="nombrecompleto"]').value =
                direccion.nombre_receptor || "";

            document.querySelector('[name="telfono"]').value =
                direccion.telefono || "";

            document.querySelector('[name="direccin"]').value =
                direccion.calle || "";

            document.querySelector('[name="numero"]').value =
                direccion.numero || "";

            document.querySelector('[name="colonia"]').value =
                direccion.colonia || "";

            document.querySelector('[name="ciudad"]').value =
                direccion.ciudad || "";

            document.querySelector('[name="estado"]').value =
                direccion.estado || "";

            document.querySelector('[name="cdigopostal"]').value =
                direccion.codigo_postal || "";

            document.querySelector('[name="referencias"]').value =
                direccion.referencias || "";

            actualizarResumen();
        });

    } catch (error) {
        console.error("Error al cargar direcciones:", error);

        mostrarAlerta(
            "No se pudieron cargar las direcciones guardadas.",
            "error"
        );
    }
}

async function confirmarPedido() {
    // Evito que se envie la compra mas de una vez al mismo tiempo.
    if (procesandoCompra) return;

    const formulario = document.getElementById("form-checkout");
    const boton = document.getElementById("confirmar-pedido");

    procesandoCompra = true;
    boton.disabled = true;

    try {
        let pedido;

        if (pedidoPendiente?.id) {
            // Volver a consultar el estado antes de cobrar.
            boton.textContent = "Verificando pedido...";

            pedido = await api.get(
                `/pedidos/${Number(pedidoPendiente.id)}`
            );

            if (!pedido || !pedido.id_pedido) {
                throw new Error("No se pudo recuperar el pedido.");
            }

            if (pedido.estado === "PROCESANDO") {
                const pagos = await pagoService.obtenerPagos();

                const pago = pagos.find(
                    item => Number(item.id_pedido) ===
                        Number(pedido.id_pedido)
                );

                if (!pago) {
                    throw new Error(
                        "El pedido esta procesado, pero no encontramos su pago."
                    );
                }

                finalizarCompra(pedido, pago);
                return;
            }

            if (pedido.estado !== "PENDIENTE") {
                throw new Error(
                    "Este pedido ya no esta disponible para pago."
                );
            }

            totalPedidoActual = Number(pedido.total);

        } else {
            if (!formulario.checkValidity()) {
                formulario.reportValidity();
                return;
            }

            const envioSeleccionado = document.querySelector(
                'input[name="envio"]:checked'
            );

            const pagoSeleccionado = document.querySelector(
                'input[name="pago"]:checked'
            );

            if (!envioSeleccionado) {
                throw new Error("Selecciona un metodo de envio.");
            }

            if (!pagoSeleccionado) {
                throw new Error("Selecciona un metodo de pago.");
            }

            if (carritoCheckout.length === 0) {
                throw new Error("Tu carrito esta vacio.");
            }

            const direccion = {
                nombre_receptor: document.querySelector(
                    '[name="nombrecompleto"]'
                ).value.trim(),

                telefono: document.querySelector(
                    '[name="telfono"]'
                ).value.trim(),

                calle: document.querySelector(
                    '[name="direccin"]'
                ).value.trim(),

                numero: document.querySelector(
                    '[name="numero"]'
                ).value.trim(),

                colonia: document.querySelector(
                    '[name="colonia"]'
                ).value.trim(),

                ciudad: document.querySelector(
                    '[name="ciudad"]'
                ).value.trim(),

                estado: document.querySelector(
                    '[name="estado"]'
                ).value.trim(),

                codigo_postal: document.querySelector(
                    '[name="cdigopostal"]'
                ).value.trim(),

                referencias: document.querySelector(
                    '[name="referencias"]'
                ).value.trim()
            };

            const direccionSeleccionada = document.querySelector(
                'input[name="direccion-guardada"]:checked'
            );

            let direccionPedido;

            boton.textContent = "Registrando pedido...";

            // Utilizo la direccion guardada o registro los datos del formulario.
            if (direccionSeleccionada) {
                direccionPedido =
                    await direccionService.obtenerDireccion(
                        Number(direccionSeleccionada.value)
                    );
            } else {
                direccionPedido =
                    await direccionService.agregarDireccion(direccion);
            }

            totalPedidoActual =
                obtenerSubtotal() + obtenerCostoEnvio();

            pedido = await pedidoService.crearPedido(
                direccionPedido.id,
                obtenerCostoEnvio(),
                pagoSeleccionado.value
            );

            if (!pedido || !pedido.id) {
                throw new Error(
                    "No se pudo obtener el identificador del pedido."
                );
            }

            // Guardo el pedido para poder recuperarlo si el pago no termina.
            pedidoPendiente = {
                id: Number(pedido.id)
            };

            localStorage.setItem(
                clavePedidoPendiente,
                JSON.stringify(pedidoPendiente)
            );
        }

        // El pedido ya esta registrado; ahora se procesa el pago.
        boton.textContent = "Simulando pago...";

        const pago = await pagoService.simularPago(
            pedido.id_pedido || pedido.id,
            totalPedidoActual
        );

        if (!pago || !pago.id_pago) {
            throw new Error(
                "No se recibio la confirmacion del pago."
            );
        }

        finalizarCompra(pedido, pago);

    } catch (error) {
        console.error("Error al confirmar el pedido:", error);

        mostrarAlerta(
            error.message || "No se pudo completar la compra.",
            "error"
        );

        boton.textContent = pedidoPendiente?.id
            ? `Reintentar pago del pedido #${pedidoPendiente.id}`
            : "Confirmar pedido";

    } finally {
        procesandoCompra = false;

        if (carritoCheckout.length > 0) {
            boton.disabled = false;
        }
    }
}

function finalizarCompra(pedido, pago) {
    localStorage.removeItem(clavePedidoPendiente);
    pedidoPendiente = null;

    mostrarAlerta(
        `¡Compra realizada! Pedido #${pedido.id_pedido || pedido.id}. Pago #${pago.id_pago} aprobado.`,
        "exito"
    );

    carritoCheckout = [];

    const formulario = document.getElementById("form-checkout");
    formulario?.reset();

    mostrarProductosCheckout();

    document.getElementById("checkout-productos").innerHTML = `
        <div class="empty-space">
            <div>
                <strong>¡Pedido realizado!</strong>
                <p>Gracias por comprar en Rollhaven.</p>
                <p>Pedido #${pedido.id_pedido || pedido.id}</p>
                <p>Pago aprobado.</p>
            </div>
        </div>
    `;

    actualizarResumen();

    const boton = document.getElementById("confirmar-pedido");
    boton.disabled = true;
    boton.textContent = "Compra completada";
}

document.addEventListener("DOMContentLoaded", async () => {
    await cargarCheckout();

    const formulario = document.getElementById("form-checkout");

    formulario?.addEventListener("input", actualizarResumen);

    document
        .querySelectorAll('input[name="envio"], input[name="pago"]')
        .forEach(radio => {
            radio.addEventListener("change", actualizarResumen);
        });

    document
        .getElementById("confirmar-pedido")
        ?.addEventListener("click", confirmarPedido);
});