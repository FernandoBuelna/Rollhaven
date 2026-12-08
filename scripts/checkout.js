let carritoCheckout = [];
let pedidoPendiente = null;
let clavePedidoPendiente = null;
let procesandoCompra = false;

// Estado de la integración con PayPal (JavaScript SDK v6).
const PAYPAL_SDK_URL = "https://www.sandbox.paypal.com/web-sdk/v6/core";
let paypalSdk = null;
let sesionPaypal = null;
let pedidoPaypal = null;

// Solo se usa para mostrar el resumen; el servidor calcula el costo real.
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
    const d = pedido.direccion || {};

    const campos = {
        nombrecompleto: d.nombre_receptor,
        telfono: d.telefono,
        direccin: d.calle,
        numero: d.numero,
        colonia: d.colonia,
        ciudad: d.ciudad,
        estado: d.estado,
        cdigopostal: d.codigo_postal,
        referencias: d.referencias
    };

    // El pedido ya existe: muestro sus datos y bloqueo el formulario.
    Object.entries(campos).forEach(([nombre, valor]) => {
        const campo = document.querySelector(`[name="${nombre}"]`);

        if (campo) {
            campo.value = valor || "";
            campo.disabled = true;
        }
    });

    const envio = Number(pedido.costo_envio) === COSTOS_ENVIO.express
        ? "express"
        : "estandar";

    document.querySelectorAll('input[name="envio"]').forEach(radio => {
        radio.checked = radio.value === envio;
        radio.disabled = true;
    });

    actualizarResumen();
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
            efectivo: "Efectivo contra entrega",
            paypal: "PayPal"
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

        const pagoSeleccionado = document.querySelector(
            'input[name="pago"]:checked'
        );

        if (!pagoSeleccionado) {
            throw new Error("Selecciona un metodo de pago.");
        }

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

        } else {
            if (!formulario.checkValidity()) {
                formulario.reportValidity();
                return;
            }

            const envioSeleccionado = document.querySelector(
                'input[name="envio"]:checked'
            );

            if (!envioSeleccionado) {
                throw new Error("Selecciona un metodo de envio.");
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

            pedido = await pedidoService.crearPedido(
                direccionPedido.id,
                envioSeleccionado.value,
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
        const idPedido = Number(pedido.id_pedido || pedido.id);

        if (pagoSeleccionado.value === "paypal") {
            boton.textContent = `Reintentar pago del pedido #${idPedido}`;
            await mostrarPagoPaypal(idPedido);
            return;
        }

        boton.textContent = "Confirmando pedido...";

        const pago = await pagoService.pagarEfectivo(idPedido);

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
        
        const estadoPaypal = document.getElementById("paypal-estado");
        if (estadoPaypal) estadoPaypal.textContent = "";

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


// Carga el SDK de PayPal solo cuando se necesita.
async function cargarSdkPaypal() {
    if (paypalSdk) return;

    const { clientId } = await pagoService.obtenerConfigPaypal();

    await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = PAYPAL_SDK_URL;
        script.async = true;
        script.onload = resolve;
        script.onerror = () => reject(new Error("No se pudo cargar PayPal. Revisa tu conexión."));
        document.head.appendChild(script);
    });

    paypalSdk = await window.paypal.createInstance({
        clientId,
        components: ["paypal-payments"],
        pageType: "checkout"
    });
}

// El comprador aprobó el pago en PayPal; el servidor lo captura y lo verifica.
async function aprobarPagoPaypal(datos) {
    const estado = document.getElementById("paypal-estado");

    try {
        estado.textContent = "Confirmando el pago con PayPal...";

        const pago = await pagoService.capturarPaypal(pedidoPaypal, datos.orderId);

        finalizarCompra({ id_pedido: pedidoPaypal }, pago);
    } catch (error) {
        console.error("Error al capturar el pago de PayPal:", error);
        estado.textContent = "";
        mostrarAlerta(error.message || "No se pudo confirmar el pago con PayPal.", "error");
    }
}

async function mostrarPagoPaypal(idPedido) {
    const area = document.getElementById("paypal-area");
    const botonPaypal = document.getElementById("paypal-button");
    const estado = document.getElementById("paypal-estado");

    pedidoPaypal = idPedido;
    area.hidden = false;
    estado.textContent = "Cargando PayPal...";

    await cargarSdkPaypal();

    const elegibles = await paypalSdk.findEligibleMethods({ currencyCode: "MXN" });

    if (!elegibles.isEligible("paypal")) {
        throw new Error("PayPal no está disponible en este momento.");
    }

    if (!sesionPaypal) {
        sesionPaypal = paypalSdk.createPayPalOneTimePaymentSession({
            onApprove: aprobarPagoPaypal,
            onCancel: () => {
                estado.textContent = "Cancelaste el pago. Puedes intentarlo de nuevo.";
            },
            onError: error => {
                console.error("Error de PayPal:", error);
                estado.textContent = "";
                mostrarAlerta("Ocurrió un error con PayPal. Intenta de nuevo.", "error");
            }
        });

        // La orden se crea en el servidor; la promesa se pasa sin await
        // para que el navegador permita abrir la ventana de PayPal.
        botonPaypal.addEventListener("click", () => {
            const ordenPromesa = pagoService.crearOrdenPaypal(pedidoPaypal);

            sesionPaypal
                .start({ presentationMode: "auto" }, ordenPromesa)
                .catch(error => {
                    console.error("No se pudo iniciar PayPal:", error);
                    mostrarAlerta(error.message || "No se pudo abrir PayPal.", "error");
                });
        });
    }

    botonPaypal.hidden = false;
    estado.textContent = `Pedido #${idPedido} registrado. Pulsa el botón de PayPal para pagar.`;
    area.scrollIntoView({ behavior: "smooth", block: "center" });
}

function finalizarCompra(pedido, pago) {
    localStorage.removeItem(clavePedidoPendiente);
    pedidoPendiente = null;

    carritoCheckout = [];

    const area = document.getElementById("paypal-area");
    if (area) area.hidden = true;

    const idPedido = pedido.id_pedido || pedido.id;

    mostrarAlerta(
        pago.metodo === "EFECTIVO"
            ? `¡Pedido #${idPedido} confirmado! Pagarás en efectivo al recibirlo.`
            : `¡Compra realizada! Pedido #${idPedido} pagado con PayPal.`,
        "exito"
    );

    // Redirigir al historial de pedidos despues de confirmar el pago.
    setTimeout(() => {
        window.location.href = "/pages/cuenta.html#pedidos";
    }, 2000);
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