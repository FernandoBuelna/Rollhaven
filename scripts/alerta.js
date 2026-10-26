function mostrarAlerta(mensaje, tipo = "info", duracion = 3000) {

    let contenedor = document.querySelector(".alertas-container");

    if (!contenedor) {
        contenedor = document.createElement("div");
        contenedor.className = "alertas-container";
        document.body.appendChild(contenedor);
    }

    const alerta = document.createElement("div");
    alerta.className = `alerta alerta-${tipo}`;

    const iconos = {
        exito: "✓",
        error: "✕",
        advertencia: "!",
        info: "i"
    };

    const icono = iconos[tipo] || iconos.info;

    alerta.innerHTML = `
        <span class="alerta-icono">${icono}</span>
        <span class="alerta-mensaje">${mensaje}</span>
        <button class="alerta-cerrar" type="button">&times;</button>
    `;

    contenedor.appendChild(alerta);

    requestAnimationFrame(() => {
        alerta.classList.add("mostrar");
    });

    const botonCerrar = alerta.querySelector(".alerta-cerrar");

    botonCerrar.addEventListener("click", () => {
        cerrarAlerta(alerta);
    });

    if (duracion > 0) {
        setTimeout(() => {
            cerrarAlerta(alerta);
        }, duracion);
    }
}

function cerrarAlerta(alerta) {

    alerta.classList.remove("mostrar");
    alerta.classList.add("cerrando");

    setTimeout(() => {
        alerta.remove();
    }, 300);
}