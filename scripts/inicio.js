
const sesion = JSON.parse(localStorage.getItem("rollhaven_sesion"));

if (sesion) {
  mostrarAlerta(`Bienvenido, ${sesion.nombre}.`, "exito");
} else {
  mostrarAlerta("Bienvenido a Rollhaven.", "info");
}

const enlaceCuenta = document.getElementById("enlace-cuenta");

if (enlaceCuenta) {
  if (sesion) {
    enlaceCuenta.href = "cuenta.html";
    enlaceCuenta.querySelector("span").textContent = "Mi cuenta";
  } else {
    enlaceCuenta.href = "login.html";
    enlaceCuenta.querySelector("span").textContent = "Login / Registro";
  }
}