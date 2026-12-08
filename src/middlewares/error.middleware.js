const ERRORES_SQLITE = {
    SQLITE_CONSTRAINT_FOREIGNKEY: {
        status: 409,
        mensaje: "La operación no se puede realizar porque el registro está relacionado con otros datos."
    },
    SQLITE_CONSTRAINT_TRIGGER: {
        status: 409,
        mensaje: "La operación no se puede realizar porque el registro está relacionado con otros datos."
    },
    SQLITE_CONSTRAINT_UNIQUE: {
        status: 409,
        mensaje: "Ya existe un registro con esos datos."
    },
    SQLITE_CONSTRAINT_PRIMARYKEY: {
        status: 409,
        mensaje: "Ya existe un registro con esos datos."
    },
    SQLITE_CONSTRAINT_CHECK: {
        status: 400,
        mensaje: "Los datos enviados no cumplen las reglas de la base de datos."
    },
    SQLITE_CONSTRAINT_NOTNULL: {
        status: 400,
        mensaje: "Faltan datos obligatorios."
    }
};

function resolverError(error) {
    if (error.type === "entity.parse.failed") {
        return { status: 400, mensaje: "El cuerpo de la solicitud no es un JSON válido." };
    }

    if (error.type === "entity.too.large") {
        return { status: 413, mensaje: "La solicitud es demasiado grande." };
    }

    if (typeof error.code === "string" && error.code.startsWith("SQLITE_")) {
        return ERRORES_SQLITE[error.code] || {
            status: 500,
            mensaje: "Error interno del servidor."
        };
    }

    const status = Number(error.status);

    if (Number.isInteger(status) && status >= 400 && status < 500) {
        return { status, mensaje: error.message || "Solicitud no válida." };
    }

    return { status: 500, mensaje: "Error interno del servidor." };
}

export function manejarErrores(error, req, res, next) {
    if (res.headersSent) {
        return next(error);
    }

    const { status, mensaje } = resolverError(error);

    if (status >= 500) {
        console.error(`${req.method} ${req.originalUrl} -> ${status}`, error);
    } else {
        console.warn(`${req.method} ${req.originalUrl} -> ${status}: ${mensaje}`);
    }

    res.status(status).json({ error: mensaje });
}