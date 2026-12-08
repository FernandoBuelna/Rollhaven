const NIVELES_TIEMPO = ["anio", "trimestre", "mes", "dia"];

const NOMBRES = {
    tiempo: "Tiempo",
    anio: "Año",
    trimestre: "Trimestre",
    mes: "Mes",
    dia: "Día",
    categoria: "Categoría",
    producto: "Producto",
    cliente: "Cliente",
    ciudad: "Ciudad",
    ingresos: "Ingresos",
    unidades: "Unidades vendidas",
    pedidos: "Pedidos"
};

const COLORES = [
    "#d4a853", "#4e79a7", "#e15759", "#76b7b2",
    "#59a14f", "#edc948", "#b07aa1", "#ff9da7",
    "#9c755f", "#bab0ac"
];

const estadoOlap = {
    iniciado: false,
    opciones: null,
    nivel: 2,
    pilaDrill: [],
    grafica: null,
    ultimaConsulta: null
};

function elemento(id) {
    return document.getElementById(id);
}

function formatoValor(valor, medida) {
    if (medida === "ingresos") {
        return Number(valor || 0).toLocaleString("es-MX", {
            style: "currency",
            currency: "MXN"
        });
    }

    return Number(valor || 0).toLocaleString("es-MX");
}

function llenarSelect(select, opciones, textoVacio) {
    select.innerHTML = "";

    if (textoVacio) {
        const opcion = document.createElement("option");
        opcion.value = "";
        opcion.textContent = textoVacio;
        select.appendChild(opcion);
    }

    opciones.forEach(({ valor, texto }) => {
        const opcion = document.createElement("option");
        opcion.value = valor;
        opcion.textContent = texto;
        select.appendChild(opcion);
    });
}

function actualizarProductos() {
    const categoria = elemento("olap-categoria").value;
    const productos = estadoOlap.opciones.productos
        .filter(producto => !categoria || producto.categoria === categoria)
        .map(producto => ({ valor: producto.producto, texto: producto.producto }));

    llenarSelect(elemento("olap-producto"), productos, "Todos");
}

function dimensionFilas() {
    const filas = elemento("olap-filas").value;
    return filas === "tiempo" ? NIVELES_TIEMPO[estadoOlap.nivel] : filas;
}

function actualizarBotonesDrill() {
    const esTiempo = elemento("olap-filas").value === "tiempo";

    elemento("olap-drilldown").disabled = !esTiempo || estadoOlap.nivel === NIVELES_TIEMPO.length - 1;
    elemento("olap-rollup").disabled = !esTiempo || estadoOlap.nivel === 0;
}

// Convierte una etiqueta de tiempo (2026, 2026-T3, 2026-07) en un rango de fechas.
function rangoDePeriodo(etiqueta, nivel) {
    if (nivel === "anio") {
        return { desde: `${etiqueta}-01-01`, hasta: `${etiqueta}-12-31` };
    }

    if (nivel === "trimestre") {
        const [anio, trimestre] = etiqueta.split("-T").map(Number);
        const mesInicio = (trimestre - 1) * 3 + 1;
        const ultimoDia = new Date(anio, mesInicio + 2, 0).getDate();

        return {
            desde: `${anio}-${String(mesInicio).padStart(2, "0")}-01`,
            hasta: `${anio}-${String(mesInicio + 2).padStart(2, "0")}-${ultimoDia}`
        };
    }

    if (nivel === "mes") {
        const [anio, mes] = etiqueta.split("-").map(Number);
        const ultimoDia = new Date(anio, mes, 0).getDate();

        return {
            desde: `${etiqueta}-01`,
            hasta: `${etiqueta}-${ultimoDia}`
        };
    }

    return null;
}

function leerConsulta() {
    return {
        desde: elemento("olap-desde").value,
        hasta: elemento("olap-hasta").value,
        categoria: elemento("olap-categoria").value,
        producto: elemento("olap-producto").value,
        medida: elemento("olap-medida").value,
        filas: dimensionFilas(),
        columnas: elemento("olap-columnas").value
    };
}

function describirConsulta(consulta) {
    const partes = [`${NOMBRES[consulta.medida]} por ${NOMBRES[consulta.filas]}`];

    if (consulta.columnas) partes.push(`× ${NOMBRES[consulta.columnas]}`);

    const filtros = [];
    if (consulta.desde || consulta.hasta) filtros.push(`${consulta.desde || "inicio"} a ${consulta.hasta || "fin"}`);
    if (consulta.categoria) filtros.push(`categoría ${consulta.categoria}`);
    if (consulta.producto) filtros.push(`producto ${consulta.producto}`);

    if (filtros.length) partes.push(`| Filtros: ${filtros.join(", ")}`);

    return `Vista: ${partes.join(" ")}`;
}

// Reorganiza los datos {fila, columna, valor} en forma de tabla pivote.
function armarPivote(datos) {
    const filas = [...new Set(datos.map(dato => dato.fila))];
    const columnas = [...new Set(datos.map(dato => dato.columna))];
    const valores = new Map(datos.map(dato => [`${dato.fila}|${dato.columna}`, dato.valor]));

    return { filas, columnas, valores };
}

function dibujarGrafica(pivote, medida) {
    const tipo = elemento("olap-tipo").value;

    const datasets = pivote.columnas.map((columna, indice) => ({
        label: columna,
        data: pivote.filas.map(fila => pivote.valores.get(`${fila}|${columna}`) ?? 0),
        backgroundColor: COLORES[indice % COLORES.length],
        borderColor: COLORES[indice % COLORES.length],
        tension: 0.3
    }));

    if (estadoOlap.grafica) {
        estadoOlap.grafica.destroy();
    }

    estadoOlap.grafica = new Chart(elemento("olap-grafica"), {
        type: tipo,
        data: { labels: pivote.filas, datasets },
        options: {
            responsive: true,
            plugins: {
                legend: { display: pivote.columnas.length > 1, labels: { color: "#ddd" } },
                tooltip: {
                    callbacks: {
                        label: contexto => `${contexto.dataset.label}: ${formatoValor(contexto.parsed.y, medida)}`
                    }
                }
            },
            scales: {
                x: { ticks: { color: "#bbb" }, grid: { color: "rgba(255,255,255,0.05)" } },
                y: { ticks: { color: "#bbb" }, grid: { color: "rgba(255,255,255,0.08)" } }
            },
            onClick: (evento, elementos) => {
                if (elementos.length > 0) {
                    drillDownEnPeriodo(pivote.filas[elementos[0].index]);
                }
            }
        }
    });
}

function dibujarTabla(pivote, consulta) {
    const encabezado = elemento("olap-thead");
    const cuerpo = elemento("olap-tbody");
    const conTotal = pivote.columnas.length > 1 && consulta.medida !== "pedidos";

    encabezado.innerHTML = "";
    cuerpo.innerHTML = "";

    const filaEncabezado = document.createElement("tr");
    const titulos = [NOMBRES[consulta.filas], ...pivote.columnas];
    if (conTotal) titulos.push("Total");

    titulos.forEach(titulo => {
        const celda = document.createElement("th");
        celda.textContent = titulo;
        filaEncabezado.appendChild(celda);
    });

    encabezado.appendChild(filaEncabezado);

    if (pivote.filas.length === 0) {
        const fila = document.createElement("tr");
        const celda = document.createElement("td");
        celda.colSpan = titulos.length;
        celda.textContent = "No hay ventas con estos filtros.";
        fila.appendChild(celda);
        cuerpo.appendChild(fila);
        return;
    }

    pivote.filas.forEach(nombreFila => {
        const fila = document.createElement("tr");
        const primera = document.createElement("td");
        primera.textContent = nombreFila;
        fila.appendChild(primera);

        let total = 0;

        pivote.columnas.forEach(columna => {
            const valor = pivote.valores.get(`${nombreFila}|${columna}`) ?? 0;
            total += valor;

            const celda = document.createElement("td");
            celda.textContent = formatoValor(valor, consulta.medida);
            fila.appendChild(celda);
        });

        if (conTotal) {
            const celda = document.createElement("td");
            celda.textContent = formatoValor(total, consulta.medida);
            fila.appendChild(celda);
        }

        cuerpo.appendChild(fila);
    });
}

async function consultarOlap() {
    const consulta = leerConsulta();
    const parametros = new URLSearchParams();

    Object.entries(consulta).forEach(([clave, valor]) => {
        if (valor) parametros.set(clave, valor);
    });

    try {
        const resultado = await api.get(`/olap/consulta?${parametros}`);
        const pivote = armarPivote(resultado.datos);

        elemento("olap-ingresos").textContent = formatoValor(resultado.totales.ingresos, "ingresos");
        elemento("olap-unidades").textContent = formatoValor(resultado.totales.unidades, "unidades");
        elemento("olap-pedidos").textContent = formatoValor(resultado.totales.pedidos, "pedidos");
        elemento("olap-descripcion").textContent = describirConsulta(consulta);

        dibujarGrafica(pivote, consulta.medida);
        dibujarTabla(pivote, consulta);
        actualizarBotonesDrill();

        estadoOlap.ultimaConsulta = consulta;
    } catch (error) {
        mostrarAlerta(error.message, "error");
    }
}

// Drill-down sobre un periodo: filtra a ese periodo y baja un nivel.
function drillDownEnPeriodo(etiqueta) {
    if (elemento("olap-filas").value !== "tiempo") return;
    if (estadoOlap.nivel === NIVELES_TIEMPO.length - 1) return;

    const rango = rangoDePeriodo(etiqueta, NIVELES_TIEMPO[estadoOlap.nivel]);
    if (!rango) return;

    estadoOlap.pilaDrill.push({
        nivel: estadoOlap.nivel,
        desde: elemento("olap-desde").value,
        hasta: elemento("olap-hasta").value
    });

    elemento("olap-desde").value = rango.desde;
    elemento("olap-hasta").value = rango.hasta;
    estadoOlap.nivel += 1;

    consultarOlap();
}

// Drill-down general: baja un nivel sin cambiar el rango de fechas.
function drillDown() {
    if (estadoOlap.nivel < NIVELES_TIEMPO.length - 1) {
        estadoOlap.pilaDrill.push({
            nivel: estadoOlap.nivel,
            desde: elemento("olap-desde").value,
            hasta: elemento("olap-hasta").value
        });

        estadoOlap.nivel += 1;
        consultarOlap();
    }
}

// Roll-up: regresa al nivel anterior y a su rango de fechas.
function rollUp() {
    const anterior = estadoOlap.pilaDrill.pop();

    if (anterior) {
        estadoOlap.nivel = anterior.nivel;
        elemento("olap-desde").value = anterior.desde;
        elemento("olap-hasta").value = anterior.hasta;
    } else if (estadoOlap.nivel > 0) {
        estadoOlap.nivel -= 1;
    }

    consultarOlap();
}

function limpiarFiltros() {
    const { rango } = estadoOlap.opciones;

    elemento("olap-desde").value = rango.desde || "";
    elemento("olap-hasta").value = rango.hasta || "";
    elemento("olap-categoria").value = "";
    actualizarProductos();
    estadoOlap.nivel = 2;
    estadoOlap.pilaDrill = [];

    consultarOlap();
}

async function iniciarGraficasOlap() {
    if (estadoOlap.iniciado) {
        consultarOlap();
        return;
    }

    try {
        estadoOlap.opciones = await api.get("/olap/opciones");
        estadoOlap.iniciado = true;

        const dimensiones = ["categoria", "producto", "cliente", "ciudad"]
            .map(valor => ({ valor, texto: NOMBRES[valor] }));

        llenarSelect(elemento("olap-medida"), ["ingresos", "unidades", "pedidos"]
            .map(valor => ({ valor, texto: NOMBRES[valor] })));
        llenarSelect(elemento("olap-filas"), [{ valor: "tiempo", texto: "Tiempo" }, ...dimensiones]);
        llenarSelect(elemento("olap-columnas"), dimensiones, "Ninguna");
        llenarSelect(elemento("olap-categoria"), estadoOlap.opciones.categorias
            .map(categoria => ({ valor: categoria, texto: categoria })), "Todas");
        actualizarProductos();

        elemento("olap-categoria").addEventListener("change", actualizarProductos);
        elemento("olap-filas").addEventListener("change", actualizarBotonesDrill);
        elemento("olap-consultar").addEventListener("click", consultarOlap);
        elemento("olap-drilldown").addEventListener("click", drillDown);
        elemento("olap-rollup").addEventListener("click", rollUp);
        elemento("olap-limpiar").addEventListener("click", limpiarFiltros);

        limpiarFiltros();
    } catch (error) {
        mostrarAlerta(error.message, "error");
    }
}