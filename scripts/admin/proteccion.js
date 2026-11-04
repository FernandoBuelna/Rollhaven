(() => {
    const sesion = JSON.parse(localStorage.getItem("rollhaven_sesion"));
    const usuarios = JSON.parse(localStorage.getItem("rollhaven_usuarios")) || [];

    const administrador = usuarios.find(
        usuario => usuario.id === sesion?.id
    );

    if (
        !sesion ||
        sesion.rol !== "ADMIN" ||
        !administrador ||
        administrador.rol !== "ADMIN" ||
        administrador.activo === false
    ) {
        localStorage.removeItem("rollhaven_sesion");
        window.location.replace("login.html");
    }
})();

document.getElementById("cerrar-sesion")?.addEventListener("click", () => {
  localStorage.removeItem("rollhaven_sesion");
  window.location.replace("login.html");
});