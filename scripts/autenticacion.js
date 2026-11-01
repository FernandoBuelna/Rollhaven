const formRegistro = document.getElementById("form-registro");

if (formRegistro) {
  formRegistro.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const correo = document.getElementById("correo").value.trim().toLowerCase();
    const telefono = document.getElementById("telefono").value.trim();
    const contrasena = document.getElementById("contrasena").value;
    const confirmarContrasena = document.getElementById(
      "confirmar-contrasena",
    ).value;

    const mensaje = document.getElementById("mensaje-registro");

    if (contrasena !== confirmarContrasena) {
      mensaje.textContent = "Las contraseñas no coinciden.";
      return;
    }

    const usuarios = JSON.parse(localStorage.getItem("rollhaven_usuarios")) || [];

    const correoExiste = usuarios.some((usuario) => usuario.correo === correo);

    if (correoExiste) {
      mensaje.textContent = "Ya existe una cuenta con este correo.";
      return;
    }

    const nuevoUsuario = {
      id: Date.now(),
      nombre: nombre,
      correo: correo,
      telefono: telefono,
      contrasena: contrasena,
    };

    usuarios.push(nuevoUsuario);

    localStorage.setItem("rollhaven_usuarios", JSON.stringify(usuarios));

    mostrarAlerta("Cuenta creada correctamente.", "exito");

    window.location.href = "login.html";
  });
}

const formLogin = document.getElementById("form-login");

if (formLogin) {
  formLogin.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const correo = document
      .getElementById("correo-login")
      .value.trim()
      .toLowerCase();

    const contrasena = document.getElementById("contrasena-login").value;

    const mensaje = document.getElementById("mensaje-login");

    const usuarios = JSON.parse(localStorage.getItem("rollhaven_usuarios")) || [];

    const usuarioEncontrado = usuarios.find(
      (usuario) =>
        usuario.correo === correo && usuario.contrasena === contrasena,
    );

    if (!usuarioEncontrado) {
      mensaje.textContent = "Correo o contraseña incorrectos.";
      mostrarAlerta("Correo o contraseña incorrectos.", "error");
      return;
    }

    const sesion = {
      id: usuarioEncontrado.id,
      nombre: usuarioEncontrado.nombre,
      correo: usuarioEncontrado.correo,
    };

    localStorage.setItem("rollhaven_sesion", JSON.stringify(sesion));

    window.location.href = "index.html";
  });
}
