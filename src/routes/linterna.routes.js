import { Router } from "express";

const router = Router();

router.post("/linterna", (req, res) => {
    const alumno = req.body.alumno;
    const capacidad = Number(req.body.capacidad);
    const consumo = Number(req.body.consumo);

    if (!alumno) {
        return res.status(400).json({ error: "Falta el nombre del alumno." });
    }

    if (capacidad <= 0) return res.status(400).json({ error: "Capacidad no puede ser menor o igual a 0." });

    if (consumo <= 0) return res.status(400).json({ error: "Consumo no puede ser menor o igual a 0." });

    const horasFuncionamiento = capacidad / consumo;

    res.json({ alumno, capacidad, consumo, horasFuncionamiento });
});

export default router;