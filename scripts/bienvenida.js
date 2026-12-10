document.getElementById("form-bienvenida").addEventListener("submit", async evento => {
    evento.preventDefault();

    const datos = Object.fromEntries(new FormData(evento.target));

    try {
        const respuesta = await api.post("/retos/bienvenida", datos);
        document.getElementById("resultado").textContent = JSON.stringify(respuesta, null, 2);
    } catch (error) {
        document.getElementById("resultado").textContent = error.message;
    }
});