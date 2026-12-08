// PDF exportado desde Power BI Desktop e importado con el botón del admin.
const RUTA_REPORTE = "../assets/olap/reporte_olap.pdf";

const NOMBRES_DATOS = {
    clientes: "Clientes",
    productos: "Productos",
    lineas_venta: "Líneas de venta",
    fechas: "Fechas",
    tiempos: "Fechas",
    ventas: "Ventas"
};

function crearEstado(estado) {
    const etiqueta = document.createElement("span");
    const exito = estado === "EXITO";

    etiqueta.className = `admin-status ${exito ? "status-success" : "status-danger"}`;
    etiqueta.textContent = exito ? "Éxito" : "Error";

    return etiqueta;
}

function mostrarEtapa(id, datos) {
    const contenedor = document.getElementById(id);
    contenedor.innerHTML = "";

    if (!datos) {
        contenedor.textContent = "—";
        return;
    }

    for (const [clave, valor] of Object.entries(datos)) {
        const linea = document.createElement("div");
        linea.textContent = `${NOMBRES_DATOS[clave] || clave}: ${valor}`;
        contenedor.appendChild(linea);
    }
}

function mostrarUltimaEjecucion(registro) {
    const estado = document.getElementById("etl-estado");
    const error = document.getElementById("etl-error");

    estado.innerHTML = "";

    if (!registro) {
        estado.textContent = "Todavía no se ha ejecutado el ETL.";
        error.hidden = true;
        mostrarEtapa("etl-extraccion", null);
        mostrarEtapa("etl-transformacion", null);
        mostrarEtapa("etl-carga", null);
        return;
    }

    estado.append(
        "Última ejecución: ",
        crearEstado(registro.estado),
        ` ${registro.fecha || ""} · ${registro.duracion_segundos ?? "—"} s · ${registro.ejecutado_por || ""}`
    );

    error.hidden = !registro.error;
    error.textContent = registro.error ? `Error: ${registro.error}` : "";

    mostrarEtapa("etl-extraccion", registro.extraccion);
    mostrarEtapa("etl-transformacion", registro.transformacion);
    mostrarEtapa("etl-carga", registro.carga);
}

function agregarCelda(fila, contenido) {
    const celda = document.createElement("td");

    if (contenido instanceof Node) {
        celda.appendChild(contenido);
    } else {
        celda.textContent = contenido ?? "—";
    }

    fila.appendChild(celda);
}

async function cargarHistorial() {
    const historial = await api.get("/etl/historial");
    const tabla = document.getElementById("tabla-historial");

    tabla.innerHTML = "";

    if (historial.length === 0) {
        const fila = document.createElement("tr");
        const celda = document.createElement("td");

        celda.colSpan = 6;
        celda.textContent = "Sin ejecuciones registradas.";
        fila.appendChild(celda);
        tabla.appendChild(fila);
        return;
    }

    historial.forEach(registro => {
        const fila = document.createElement("tr");

        agregarCelda(fila, registro.fecha);
        agregarCelda(fila, crearEstado(registro.estado));
        agregarCelda(fila, registro.carga?.ventas);
        agregarCelda(fila, registro.duracion_segundos);
        agregarCelda(fila, registro.ejecutado_por);
        agregarCelda(fila, registro.error);

        tabla.appendChild(fila);
    });
}

async function cargarEtl() {
    try {
        const estado = await api.get("/etl/estado");

        mostrarUltimaEjecucion(estado.ultima_ejecucion);
        mostrarReporte(estado.reporte_powerbi);

        if (estado.en_curso) {
            const boton = document.getElementById("ejecutar-etl");
            boton.disabled = true;
            boton.textContent = "ETL en curso...";
        }

        await cargarHistorial();
    } catch (error) {
        mostrarAlerta(error.message, "error");
    }
}

async function ejecutarEtl() {
    const boton = document.getElementById("ejecutar-etl");

    boton.disabled = true;
    boton.textContent = "Ejecutando ETL...";

    try {
        const resultado = await api.post("/etl/ejecutar", {});

        mostrarUltimaEjecucion(resultado);

        if (resultado.estado === "EXITO") {
            mostrarAlerta("ETL ejecutado correctamente.", "exito");
        } else {
            mostrarAlerta("El ETL terminó con errores.", "error");
        }

        await cargarHistorial();
    } catch (error) {
        mostrarAlerta(error.message, "error");
    } finally {
        boton.disabled = false;
        boton.textContent = "Ejecutar ETL";
    }
}

function mostrarReporte(info) {
    const visor = document.getElementById("reporte-visor");
    const vacio = document.getElementById("reporte-vacio");
    const enlace = document.getElementById("abrir-reporte");
    const fecha = document.getElementById("reporte-fecha");

    if (!info?.existe) {
        visor.hidden = true;
        enlace.style.display = "none";
        vacio.hidden = false;
        fecha.textContent = "";
        return;
    }

    // El parámetro v evita que el navegador muestre una versión vieja del PDF.
    const ruta = `${RUTA_REPORTE}?v=${encodeURIComponent(info.actualizado)}`;

    visor.src = ruta;
    enlace.href = ruta;
    visor.hidden = false;
    enlace.style.display = "";
    vacio.hidden = true;
    fecha.textContent = `Exportado desde Power BI: ${new Date(info.actualizado).toLocaleString("es-MX")}`;
}

async function importarReporte() {
    const boton = document.getElementById("importar-reporte");

    boton.disabled = true;
    boton.textContent = "Importando...";

    try {
        const resultado = await api.post("/etl/reporte-powerbi", {});

        mostrarReporte(resultado.reporte_powerbi);
        mostrarAlerta(resultado.mensaje, "exito");
    } catch (error) {
        mostrarAlerta(error.message, "error");
    } finally {
        boton.disabled = false;
        boton.textContent = "Importar último reporte de Power BI";
    }
}

const PESTANAS = ["etl", "olap", "graficas"];

function cambiarPestana(nombre) {
    PESTANAS.forEach(pestana => {
        const activa = pestana === nombre;

        document.getElementById(`seccion-${pestana}`).hidden = !activa;
        document.getElementById(`tab-${pestana}`).className = activa ? "admin-button" : "admin-button-secondary";
    });

    // Las gráficas se dibujan al abrir la pestaña, cuando ya tienen tamaño.
    if (nombre === "graficas") {
        iniciarGraficasOlap();
    }
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("tab-etl").addEventListener("click", () => cambiarPestana("etl"));
    document.getElementById("tab-olap").addEventListener("click", () => cambiarPestana("olap"));
    document.getElementById("tab-graficas").addEventListener("click", () => cambiarPestana("graficas"));
    document.getElementById("ejecutar-etl").addEventListener("click", ejecutarEtl);
    document.getElementById("importar-reporte").addEventListener("click", importarReporte);

    cargarEtl();
});