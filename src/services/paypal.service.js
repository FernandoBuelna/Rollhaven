const PAYPAL_API = () => process.env.PAYPAL_API || "https://api-m.sandbox.paypal.com";

function errorApi(mensaje, status = 400) {
    return Object.assign(new Error(mensaje), { status });
}

export function obtenerClientId() {
    if (!process.env.PAYPAL_CLIENT_ID) {
        throw errorApi("PayPal no está configurado en el servidor.", 503);
    }

    return process.env.PAYPAL_CLIENT_ID;
}

async function obtenerToken() {
    const clientId = obtenerClientId();
    const secret = process.env.PAYPAL_CLIENT_SECRET;

    if (!secret) {
        throw errorApi("PayPal no está configurado en el servidor.", 503);
    }

    const credenciales = Buffer.from(`${clientId}:${secret}`).toString("base64");

    const respuesta = await fetch(`${PAYPAL_API()}/v1/oauth2/token`, {
        method: "POST",
        headers: {
            Authorization: `Basic ${credenciales}`,
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: "grant_type=client_credentials"
    });

    if (!respuesta.ok) {
        console.error("PayPal rechazó las credenciales:", respuesta.status, await respuesta.text());
        throw errorApi("No se pudo conectar con PayPal.", 409);
    }

    const datos = await respuesta.json();
    return datos.access_token;
}

async function solicitar(ruta, cuerpo) {
    const token = await obtenerToken();

    const respuesta = await fetch(`${PAYPAL_API()}${ruta}`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });

    const datos = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
        console.error(`PayPal respondió ${respuesta.status} en ${ruta}:`, JSON.stringify(datos));
        throw errorApi("PayPal no pudo completar la operación. Intenta de nuevo.", 409);
    }

    return datos;
}

// Crea la orden en PayPal por el total del pedido, calculado en el servidor.
export async function crearOrden(idPedido, total) {
    return await solicitar("/v2/checkout/orders", {
        intent: "CAPTURE",
        purchase_units: [
            {
                reference_id: `RH-${idPedido}`,
                custom_id: String(idPedido),
                description: `Pedido Rollhaven #RH-${idPedido}`,
                amount: {
                    currency_code: "MXN",
                    value: Number(total).toFixed(2)
                }
            }
        ]
    });
}

// Captura (cobra) una orden que el comprador ya aprobó.
export async function capturarOrden(idOrden) {
    if (typeof idOrden !== "string" || !/^[A-Z0-9]{10,30}$/.test(idOrden)) {
        throw errorApi("La orden de PayPal no es válida.");
    }

    return await solicitar(`/v2/checkout/orders/${idOrden}/capture`);
}