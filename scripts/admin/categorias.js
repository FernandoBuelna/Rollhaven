async function cargarCategorias() {
    const tabla = document.getElementById("tabla-categorias");

    try {
        const categorias = await categoriaService.obtenerCategorias();
        const productos = await productoRepository.obtenerTodos();

        tabla.innerHTML = categorias.map(categoria => {
            const cantidad = productos.filter(
                producto => producto.categoria === categoria.nombre
            ).length;

            return `
        <tr>
          <td><strong>${categoria.nombre}</strong></td>
          <td>${categoria.descripcion || "Sin descripción"}</td>
          <td>${cantidad}</td>
          <td class="admin-actions">
            <button class="admin-button-secondary btn-editar"
              data-id="${categoria.id}" type="button">Editar</button>
            <button class="admin-button-secondary btn-eliminar"
              data-id="${categoria.id}" type="button">Eliminar</button>
          </td>
        </tr>
      `;
        }).join("");

    } catch (error) {
        mostrarAlerta(error.message, "error");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const tabla = document.getElementById("tabla-categorias");
    const modal = document.getElementById("modal-categoria");
    const formulario = document.getElementById("form-categoria");

    let categoriaEditando = null;

    cargarCategorias();

    function abrirModal() {
        modal.classList.add("active");
    }

    function cerrarModal() {
        modal.classList.remove("active");
        formulario.reset();
        categoriaEditando = null;

        document.getElementById("titulo-modal-categoria").textContent =
            "Nueva categoría";
    }

    document.getElementById("btn-nueva-categoria")
        .addEventListener("click", abrirModal);

    document.getElementById("cerrar-modal-categoria")
        .addEventListener("click", cerrarModal);

    document.getElementById("cancelar-modal-categoria")
        .addEventListener("click", cerrarModal);

    tabla.addEventListener("click", async (evento) => {
        const editar = evento.target.closest(".btn-editar");
        const eliminar = evento.target.closest(".btn-eliminar");

        if (editar) {
            const id = Number(editar.dataset.id);

            try {
                categoriaEditando = await categoriaService.obtenerCategoria(id);

                formulario.nombre.value = categoriaEditando.nombre;
                formulario.descripcion.value = categoriaEditando.descripcion || "";

                document.getElementById("titulo-modal-categoria").textContent =
                    "Editar categoría";

                abrirModal();
            } catch (error) {
                mostrarAlerta(error.message, "error");
            }
        }

        if (eliminar) {
            const id = Number(eliminar.dataset.id);

            if (!confirm("¿Deseas eliminar esta categoría?")) return;

            try {
                await categoriaService.eliminarCategoria(id);
                await cargarCategorias();

                mostrarAlerta("Categoría eliminada correctamente.", "exito");
            } catch (error) {
                mostrarAlerta(error.message, "error");
            }
        }
    });

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const categoria = {
            nombre: formulario.nombre.value.trim(),
            descripcion: formulario.descripcion.value.trim()
        };

        const estabaEditando = Boolean(categoriaEditando);

        try {
            if (estabaEditando) {
                await categoriaService.actualizarCategoria({
                    ...categoria,
                    id: categoriaEditando.id
                });
            } else {
                await categoriaService.agregarCategoria(categoria);
            }

            await cargarCategorias();
            cerrarModal();

            mostrarAlerta(
                estabaEditando
                    ? "Categoría actualizada correctamente."
                    : "Categoría registrada correctamente.",
                "exito"
            );

        } catch (error) {
            mostrarAlerta(error.message, "error");
        }
    });

    modal.addEventListener("click", (evento) => {
        if (evento.target === modal) cerrarModal();
    });
});