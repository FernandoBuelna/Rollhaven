document.addEventListener("DOMContentLoaded", () => {
  const formularioBusqueda = document.querySelector(".search");

  if (!formularioBusqueda) {
    return;
  }

  formularioBusqueda.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const campoBusqueda = formularioBusqueda.querySelector('input[name="q"]');

    const termino = campoBusqueda.value.trim();

    if (!termino) {
      return;
    }

    const estamosEnPages = window.location.pathname.includes("/pages/");
    const rutaCatalogo = estamosEnPages
      ? "catalogo.html"
      : "pages/catalogo.html";

    window.location.href = `${rutaCatalogo}?q=${encodeURIComponent(termino)}`;
  });
});
