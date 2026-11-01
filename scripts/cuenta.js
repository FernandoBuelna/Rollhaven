document.addEventListener("DOMContentLoaded", () => {

  const sesion = JSON.parse(localStorage.getItem("rollhaven_sesion"));

  if (!sesion) {
    window.location.href = "login.html";
    return;
  }

  const nombre = document.querySelector('input[name="nombrecompleto"]');
  const correo = document.querySelector('input[name="correoelectrnico"]');
  const telefono = document.querySelector('input[name="telfono"]');
  const formulario = document.querySelector(".form-grid-static");

  if (nombre) nombre.value = sesion.nombre || "";
  if (correo) correo.value = sesion.correo || "";

  const usuarios = JSON.parse(localStorage.getItem("rollhaven_usuarios")) || [];

  const usuario = usuarios.find(
    (usuario) => usuario.id === sesion.id
  );

  if (usuario && telefono) {
    telefono.value = usuario.telefono || "";
  }

  if (formulario) {
    formulario.addEventListener("submit", (evento) => {
      evento.preventDefault();

      const nuevoNombre = nombre.value.trim();
      const nuevoTelefono = telefono.value.trim();

      if (!nuevoNombre) {
        mostrarAlerta("El nombre no puede estar vacío.", "error");
        return;
      }

      const usuariosActualizados =
        JSON.parse(localStorage.getItem("rollhaven_usuarios")) || [];

      const indice = usuariosActualizados.findIndex(
        (usuario) => usuario.id === sesion.id
      );

      if (indice === -1) {
        mostrarAlerta("No se encontró tu cuenta.", "error");
        return;
      }

      usuariosActualizados[indice].nombre = nuevoNombre;
      usuariosActualizados[indice].telefono = nuevoTelefono;

      localStorage.setItem(
        "rollhaven_usuarios",
        JSON.stringify(usuariosActualizados)
      );

      sesion.nombre = nuevoNombre;

      localStorage.setItem(
        "rollhaven_sesion",
        JSON.stringify(sesion)
      );

      mostrarAlerta("Cambios guardados correctamente.", "exito");
    });
  }
});


const botonCerrarSesion = document.getElementById("cerrar-sesion");

if (botonCerrarSesion) {
  botonCerrarSesion.addEventListener("click", (evento) => {
    evento.preventDefault();

    localStorage.removeItem("rollhaven_sesion");

    window.location.href = "index.html";
  });
}