document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById("form-login-admin");

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const correo = document.getElementById("correo-admin").value.trim();
        const contrasena = document.getElementById("contrasena-admin").value;

        try {
            const sesion = await usuarioService.iniciarSesion(correo, contrasena);

            if (sesion.rol !== "ADMIN") {
                await usuarioService.cerrarSesion();
                throw new Error("No tienes permisos para acceder al panel.");
            }

            window.location.href = "index.html";

        } catch (error) {
            mostrarAlerta(error.message, "error");
        }
    });
});