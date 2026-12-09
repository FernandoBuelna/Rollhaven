document.getElementById("form-prueba").addEventListener("submit", async evento => {
    evento.preventDefault();

    const datos = Object.fromEntries(new FormData(evento.target));
    datos.alumno = "José Fernando Buelna Espinoza";

    try {
        const respuesta = await api.post("/prueba/descuento", datos);
        document.getElementById("resultado").textContent = JSON.stringify(respuesta, null, 2);
    } catch (error) {
        document.getElementById("resultado").textContent = error.message;
    }
});