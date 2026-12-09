import { Router } from "express";

const router = Router();

router.post("/descuento", (req, res) => {
    const alumno = req.body.alumno;
    const subtotal = Number(req.body.subtotal);
    const porcentaje = Number(req.body.porcentaje);

    if (!alumno) {
        return res.status(400).json({ error: "Falta el nombre del alumno." });
    }

    const descuento = subtotal * porcentaje / 100;
    const total = subtotal - descuento;

    res.json({ alumno, subtotal, descuento, total });
});

export default router;