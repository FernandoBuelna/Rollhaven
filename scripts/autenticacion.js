const formRegistro = document.getElementById("form-registro");

if (formRegistro) {
    formRegistro.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const nombreCompleto = document.getElementById("nombre").value.trim();
        const partesNombre = nombreCompleto.split(/\s+/).filter(Boolean);

        if (partesNombre.length < 2) {
            mensaje.textContent = "Ingresa tu nombre y al menos un apellido.";
            return;
        }

        const nombre = partesNombre.shift();
        const apellido = partesNombre.join(" ");

        const correo = document.getElementById("correo").value.trim().toLowerCase();
        const telefono = document.getElementById("telefono").value.trim();
        const contrasena = document.getElementById("contrasena").value;
        const confirmarContrasena = document.getElementById("confirmar-contrasena").value;
        const mensaje = document.getElementById("mensaje-registro");
        if (contrasena !== confirmarContrasena) {
            mensaje.textContent = "Las contraseñas no coinciden.";
            return;
        }

        try {
            await usuarioService.registrarUsuario({
                nombre,
                apellido,
                correo,
                telefono,
                contrasena
            });

            mostrarAlerta("Cuenta creada correctamente.", "exito");
            window.location.href = "login.html";

        } catch (error) {
            mensaje.textContent = error.message;
        }
    });
}

const formLogin = document.getElementById("form-login");

if (formLogin) {
    formLogin.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const correo = document.getElementById("correo-login").value.trim().toLowerCase();
        const contrasena = document.getElementById("contrasena-login").value;
        const mensaje = document.getElementById("mensaje-login");

        try {
            await usuarioService.iniciarSesion(correo, contrasena);
            window.location.href = "../index.html";

        } catch (error) {
            mensaje.textContent = error.message;
            mostrarAlerta(error.message, "error");
        }
    });
}