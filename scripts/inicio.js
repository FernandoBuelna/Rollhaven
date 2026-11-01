
const sesion = JSON.parse(localStorage.getItem("rollhaven_sesion"));

if (sesion) {
  mostrarAlerta(`Bienvenido, ${sesion.nombre}.`, "exito");
} else {
  mostrarAlerta("Bienvenido a Rollhaven.", "info");
}

const enlaceCuenta = document.getElementById("enlace-cuenta");

if (enlaceCuenta) {
    const estamosEnPages = window.location.pathname.includes("/pages/");
    const rutaBase = estamosEnPages ? "" : "pages/";

    if (sesion) {
        enlaceCuenta.href = `${rutaBase}cuenta.html`;
        enlaceCuenta.querySelector("span").textContent = "Mi cuenta";
    } else {
        enlaceCuenta.href = `${rutaBase}login.html`;
        enlaceCuenta.querySelector("span").textContent = "Login / Registro";
    }
}