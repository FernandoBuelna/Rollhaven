(() => {
    const token = localStorage.getItem(CLAVE_TOKEN);
    let sesion = null;

    try {
        sesion = JSON.parse(localStorage.getItem(CLAVE_SESION));
    } catch {
        sesion = null;
    }

    function salir() {
        localStorage.removeItem(CLAVE_TOKEN);
        localStorage.removeItem(CLAVE_SESION);
        window.location.replace("login.html");
    }

    if (!token || !sesion || sesion.rol !== "ADMIN") {
        salir();
        return;
    }

    // Ocultar la página hasta que el servidor confirme el rol.
    document.documentElement.style.visibility = "hidden";

    api.get("/usuarios/perfil")
        .then(perfil => {
            if (perfil.rol !== "ADMIN" || perfil.activo !== 1) {
                salir();
                return;
            }

            document.documentElement.style.visibility = "";
        })
        .catch(salir);

    document.getElementById("cerrar-sesion")?.addEventListener("click", salir);
})();