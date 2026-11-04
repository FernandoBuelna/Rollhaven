async function cargarProductos() {
  const tabla = document.getElementById("tabla-productos");

  try {
    const productos = await productoService.obtenerProductos();

    tabla.innerHTML = productos
      .map(
        (producto) => `
      <tr>
        <td><strong>${producto.nombre}</strong></td>
        <td>${producto.categoria}</td>
        <td>$${Number(producto.precio).toFixed(2)}</td>
        <td>${producto.stock}</td>
        <td>
          <span class="admin-status ${producto.stock > 0 ? "status-success" : "status-danger"
          }">            ${producto.stock > 0 ? "Activo" : "Agotado"}
          </span>
        </td>
        <td class="admin-actions">
          <button
            type="button"
            class="admin-button-secondary btn-editar"
            data-id="${producto.id}"
          >
            Editar
          </button>

          <button
            type="button"
            class="admin-button-secondary btn-eliminar"
            data-id="${producto.id}"
          >
            Eliminar
          </button>
        </td>
      </tr>
    `,
      )
      .join("");
  } catch (error) {
    console.error("Error al cargar productos:", error);
    tabla.innerHTML = `
      <tr>
        <td colspan="6">No se pudieron cargar los productos.</td>
      </tr>
    `;
  }
}

async function cargarCategorias() {
  const selector = document.getElementById("categoria-producto");

  try {
    const categorias = await categoriaService.obtenerCategorias();

    selector.innerHTML = `
      <option value="">Seleccionar categoría</option>
      ${categorias
        .map(
          (categoria) => `
            <option value="${categoria.nombre}">
              ${categoria.nombre}
            </option>
          `,
        )
        .join("")}
    `;
  } catch (error) {
    console.error("Error al cargar categorías:", error);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("modal-producto");
  const formulario = document.getElementById("form-producto");

  const botonNuevo = document.getElementById("btn-nuevo-producto");
  const botonCerrar = document.getElementById("cerrar-modal-producto");
  const botonCancelar = document.getElementById("cancelar-modal-producto");

  let productoEditando = null;

  cargarProductos();
  cargarCategorias();

  const buscador = document.getElementById("buscar-producto");
  const filtroCategoria = document.getElementById("filtrar-categoria");

  async function cargarFiltroCategorias() {
    const categorias = await categoriaService.obtenerCategorias();

    filtroCategoria.innerHTML = `
    <option value="">Todas las categorías</option>
    ${categorias
        .map(
          (categoria) => `
          <option value="${categoria.nombre}">
            ${categoria.nombre}
          </option>
        `,
        )
        .join("")}
  `;
  }

  cargarFiltroCategorias();

  function aplicarFiltros() {
    const termino = buscador.value.toLowerCase().trim();
    const categoria = filtroCategoria.value;

    const filas = document.querySelectorAll("#tabla-productos tr");

    filas.forEach((fila) => {
      const nombre = fila.children[0].textContent.toLowerCase();
      const categoriaProducto = fila.children[1].textContent.trim();

      const coincideNombre = nombre.includes(termino);
      const coincideCategoria =
        categoria === "" || categoriaProducto === categoria;

      fila.style.display = coincideNombre && coincideCategoria ? "" : "none";
    });
  }

  buscador.addEventListener("input", aplicarFiltros);
  filtroCategoria.addEventListener("change", aplicarFiltros);

  document.getElementById("tabla-productos").addEventListener("click", (evento) => {
    const botonEditar = evento.target.closest(".btn-editar");
    const botonEliminar = evento.target.closest(".btn-eliminar");

    if (botonEditar) {
      const id = Number(botonEditar.dataset.id);
      editarProducto(id);
    }

    if (botonEliminar) {
      const id = Number(botonEliminar.dataset.id);
      eliminarProducto(id);
    }
  });

  function abrirModal() {
    modal.classList.add("active");
  }

  async function editarProducto(id) {
    try {
      const producto = await productoService.obtenerProducto(id);

      productoEditando = producto;

      document.getElementById("titulo-modal-producto").textContent =
        "Editar producto";

      formulario.nombre.value = producto.nombre;
      formulario.categoria.value = producto.categoria;
      formulario.precio.value = producto.precio;
      formulario.stock.value = producto.stock;
      formulario.edadMinima.value = producto.edadMinima ?? "";
      formulario.jugadoresMin.value = producto.jugadoresMin ?? "";
      formulario.jugadoresMax.value = producto.jugadoresMax ?? "";
      formulario.duracionMinutos.value = producto.duracionMinutos ?? "";
      formulario.imagen.value = producto.imagen ?? "";
      formulario.descripcion.value = producto.descripcion ?? "";

      modal.classList.add("active");
    } catch (error) {
      mostrarAlerta(error.message, "error");
    }
  }
  async function eliminarProducto(id) {
    const confirmar = confirm(
      "¿Estás seguro de que deseas eliminar este producto?"
    );

    if (!confirmar) return;

    try {
      await productoService.eliminarProducto(id);

      await cargarProductos();
      aplicarFiltros();

      mostrarAlerta("Producto eliminado correctamente.", "exito");
    } catch (error) {
      mostrarAlerta(error.message, "error");
    }
  }

  function cerrarModal() {
    modal.classList.remove("active");
    formulario.reset();

    productoEditando = null;

    document.getElementById("titulo-modal-producto").textContent =
      "Nuevo producto";
  }

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const nuevoProducto = {
      nombre: formulario.nombre.value.trim(),
      categoria: formulario.categoria.value,
      precio: Number(formulario.precio.value),
      stock: Number(formulario.stock.value),
      edadMinima: Number(formulario.edadMinima.value) || 0,
      jugadoresMin: Number(formulario.jugadoresMin.value) || 1,
      jugadoresMax: Number(formulario.jugadoresMax.value) || 1,
      duracionMinutos: Number(formulario.duracionMinutos.value) || 0,
      imagen: formulario.imagen.value.trim(),
      descripcion: formulario.descripcion.value.trim(),
      disponibilidad:
        Number(formulario.stock.value) > 0 ? "Disponible" : "Agotado",
    };

    try {
      const estabaEditando = Boolean(productoEditando);
      if (productoEditando) {
        await productoService.actualizarProducto({
          ...nuevoProducto,
          id: productoEditando.id,
        });
      } else {
        await productoService.agregarProducto(nuevoProducto);
      }

      await cargarProductos();
      aplicarFiltros();

      cerrarModal();

      mostrarAlerta(
        estabaEditando
          ? "Producto actualizado correctamente."
          : "Producto registrado correctamente.",
        "exito"
      );
    } catch (error) {
      mostrarAlerta(error.message, "error");
    }
  });

  botonNuevo.addEventListener("click", abrirModal);
  botonCerrar.addEventListener("click", cerrarModal);
  botonCancelar.addEventListener("click", cerrarModal);

  modal.addEventListener("click", (evento) => {
    if (evento.target === modal) {
      cerrarModal();
    }
  });
});
