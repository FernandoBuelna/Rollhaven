import { Router } from "express";

const router = Router();

router.post("/bienvenida", (req, res) => {
    const alumno = req.body.alumno;

    if (!alumno) {
        return res.status(400).json({ error: "Falta el nombre del alumno." });
    }

    const hora = new Date().getHours();
    let mensaje = "";
    
    if (hora < 12) mensaje = "Buenos días";
    if (hora >= 12 && hora < 20) mensaje = "Buenas tardes";

    if (hora >= 20) mensaje = "Buenas noches";

    res.json({ alumno, mensaje });
});

export default router;