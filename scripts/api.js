
const API_URL = "http://localhost:3000/api";

const api = {
    async request(endpoint, options = {}) {
        const token = localStorage.getItem("rollhaven_token");

        const headers = {
            "Content-Type": "application/json",
            ...options.headers
        };

        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers
        });

        const contenido = await response.json().catch(() => ({}));

        if (!response.ok) {
            if (response.status === 401) {
                localStorage.removeItem("rollhaven_token");
                localStorage.removeItem("rollhaven_sesion");
            }

            throw new Error(
                contenido.error ||
                contenido.mensaje ||
                "Error al comunicarse con el servidor."
            );
        }

        return contenido;
    },

    get(endpoint) {
        return this.request(endpoint);
    },

    post(endpoint, datos) {
        return this.request(endpoint, {
            method: "POST",
            body: JSON.stringify(datos)
        });
    },

    put(endpoint, datos) {
        return this.request(endpoint, {
            method: "PUT",
            body: JSON.stringify(datos)
        });
    },

    patch(endpoint, datos) {
        return this.request(endpoint, {
            method: "PATCH",
            body: JSON.stringify(datos)
        });
    },

    delete(endpoint) {
        return this.request(endpoint, {
            method: "DELETE"
        });
    }
};

window.api = api;
