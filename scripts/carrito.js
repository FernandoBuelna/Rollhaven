
function formatoMoneda(cantidad) {
    return new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN"
    }).format(cantidad);
}

// Desactiva el acceso al checkout cuando el carrito esta vacio.
function actualizarBotonCheckout(vacio) {
    const botonCheckout = document.getElementById("ir-checkout");

    if (!botonCheckout) return;

    botonCheckout.setAttribute("aria-disabled", String(vacio));
    botonCheckout.tabIndex = vacio ? -1 : 0;
    botonCheckout.style.pointerEvents = vacio ? "none" : "auto";
    botonCheckout.style.opacity = vacio ? "0.5" : "1";
}

// Muestra un mensaje cuando el usuario no ha iniciado sesion.
function mostrarCarritoSinSesion() {
    const contenedor = document.getElementById("items-carrito");

    if (contenedor) {
        contenedor.innerHTML = `
            <div class="empty-space">
                <div>
                    <strong>Inicia sesión para consultar tu carrito</strong>
                    <p>Necesitas una cuenta para agregar y guardar productos.</p>
                    <a class="btn btn-primary" href="login.html">
                        Iniciar sesión
                    </a>
                </div>
            </div>
        `;
    }

    const subtotal = document.getElementById("subtotal");
    const total = document.getElementById("total");

    if (subtotal) subtotal.textContent = formatoMoneda(0);
    if (total) total.textContent = formatoMoneda(0);

    actualizarBotonCheckout(true);
}

async function mostrarCarrito() {
    const contenedor = document.getElementById("items-carrito");

    if (!contenedor) return;

    // Comprueba si existe un token antes de consultar el carrito.
    if (!localStorage.getItem("rollhaven_token")) {
        mostrarCarritoSinSesion();
        return;
    }

    try {
        const carrito = await carritoService.obtenerCarritoCompleto();

        contenedor.innerHTML = "";

        if (carrito.productos.length === 0) {
            contenedor.innerHTML = `
                <div class="empty-space">
                    <div>
                        <strong>Tu carrito está vacío</strong>
                        <p>Agrega productos desde el catálogo.</p>
                    </div>
                </div>
            `;
        }

        carrito.productos.forEach((producto) => {
            const fila = document.createElement("div");
            fila.className = "cart-producto";

            const nombre = document.createElement("h3");
            nombre.textContent = producto.nombre;

            const precio = document.createElement("p");
            precio.textContent =
                `Precio: ${formatoMoneda(producto.precio)}`;

            const cantidad = document.createElement("input");
            cantidad.type = "number";
            cantidad.min = "1";
            cantidad.step = "1";
            cantidad.value = producto.cantidad;
            cantidad.className = "field";

            cantidad.addEventListener("change", async () => {
                const nuevaCantidad = Number(cantidad.value);

                try {
                    await carritoService.actualizarCantidad(
                        producto.id,
                        nuevaCantidad
                    );

                    await mostrarCarrito();

                } catch (error) {
                    mostrarAlerta(error.message, "error");
                    await mostrarCarrito();
                }
            });

            const subtotal = document.createElement("strong");
            subtotal.textContent = formatoMoneda(producto.subtotal);

            const botonEliminar = document.createElement("button");
            botonEliminar.type = "button";
            botonEliminar.className = "btn btn-ghost";
            botonEliminar.textContent = "Eliminar";

            botonEliminar.addEventListener("click", async () => {
                try {
                    await carritoService.eliminarProducto(producto.id);
                    await mostrarCarrito();

                } catch (error) {
                    mostrarAlerta(error.message, "error");
                }
            });

            fila.append(
                nombre,
                precio,
                cantidad,
                subtotal,
                botonEliminar
            );

            contenedor.appendChild(fila);
        });

        const subtotalElemento = document.getElementById("subtotal");
        const totalElemento = document.getElementById("total");

        if (subtotalElemento) {
            subtotalElemento.textContent = formatoMoneda(carrito.total);
        }

        if (totalElemento) {
            totalElemento.textContent = formatoMoneda(carrito.total);
        }

        actualizarBotonCheckout(carrito.productos.length === 0);

    } catch (error) {
        console.error("Error al mostrar el carrito:", error);

        contenedor.innerHTML = `
            <div class="empty-space">
                <div>
                    <strong>No se pudo cargar tu carrito</strong>
                    <p>${error.message}</p>
                </div>
            </div>
        `;
    }
}

async function agregarAlCarrito(idProducto, cantidad = 1) {
    try {
        await carritoService.agregarProducto(idProducto, cantidad);

        await mostrarCarrito();

        mostrarAlerta("Producto agregado al carrito.", "exito");

    } catch (error) {
        mostrarAlerta(error.message, "error");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    mostrarCarrito();
});

// Detecta cambios de almacenamiento realizados en otras pestañas.
window.addEventListener("storage", mostrarCarrito);

// Escucha los botones para agregar productos desde el catalogo y detalle.
document.addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-agregar-carrito]");

    if (!boton) return;

    const tarjeta = boton.closest("[data-producto-id]");

    if (!tarjeta) return;

    const campoCantidad = tarjeta.querySelector('input[type="number"]');
    const cantidad = campoCantidad ? Number(campoCantidad.value) : 1;

    agregarAlCarrito(Number(tarjeta.dataset.productoId), cantidad);
});
