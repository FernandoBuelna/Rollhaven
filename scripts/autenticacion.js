
const formRegistro = document.getElementById("form-registro");

if (formRegistro) {
    formRegistro.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const mensaje = document.getElementById("mensaje-registro");
        mensaje.textContent = "";

        const boton = formRegistro.querySelector('button[type="submit"]');

        try {
            const nombreCompleto = document
                .getElementById("nombre")
                .value.trim();

            const partesNombre = nombreCompleto
                .split(/\s+/)
                .filter(Boolean);

            if (partesNombre.length < 2) {
                throw new Error(
                    "Ingresa tu nombre y al menos un apellido."
                );
            }

            const nombre = partesNombre.shift();
            const apellido = partesNombre.join(" ");

            const correo = document
                .getElementById("correo")
                .value.trim()
                .toLowerCase();

            const telefono = document
                .getElementById("telefono")
                .value.trim();

            const contrasena = document
                .getElementById("contrasena")
                .value;

            const confirmarContrasena = document
                .getElementById("confirmar-contrasena")
                .value;

            if (contrasena.length < 8) {
                throw new Error(
                    "La contraseña debe tener al menos 8 caracteres."
                );
            }

            if (contrasena !== confirmarContrasena) {
                throw new Error("Las contraseñas no coinciden.");
            }

            boton.disabled = true;
            boton.textContent = "Registrando...";

            await usuarioService.registrarUsuario({
                nombre,
                apellido,
                correo,
                telefono,
                contrasena
            });

            mostrarAlerta(
                "Cuenta creada correctamente.",
                "exito"
            );

            window.location.href = "login.html";

        } catch (error) {
            mensaje.textContent = error.message;
            mostrarAlerta(error.message, "error");

        } finally {
            boton.disabled = false;
            boton.textContent = "Crear una cuenta";
        }
    });
}

const formLogin = document.getElementById("form-login");

if (formLogin) {
    formLogin.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const mensaje = document.getElementById("mensaje-login");
        mensaje.textContent = "";

        const boton = formLogin.querySelector('button[type="submit"]');

        const correo = document
            .getElementById("correo-login")
            .value.trim()
            .toLowerCase();

        const contrasena = document
            .getElementById("contrasena-login")
            .value;

        try {
            boton.disabled = true;
            boton.textContent = "Iniciando sesión...";

            await usuarioService.iniciarSesion(
                correo,
                contrasena
            );

            mostrarAlerta(
                "Inicio de sesión correcto.",
                "exito"
            );

            window.location.href = "../index.html";

        } catch (error) {
            mensaje.textContent = error.message;

            mostrarAlerta(
                error.message,
                "error"
            );

        } finally {
            boton.disabled = false;
            boton.textContent = "Iniciar sesión";
        }
    });
}
