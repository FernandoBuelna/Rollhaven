// La tienda y el panel admin guardan sesiones separadas.
const ES_PANEL_ADMIN = window.location.pathname.startsWith("/admin/");
const CLAVE_TOKEN = ES_PANEL_ADMIN ? "rollhaven_admin_token" : "rollhaven_token";
const CLAVE_SESION = ES_PANEL_ADMIN ? "rollhaven_admin_sesion" : "rollhaven_sesion";
const API_URL = "/api";

const api = {
    async request(endpoint, options = {}) {
        const token = localStorage.getItem(CLAVE_TOKEN);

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
                localStorage.removeItem(CLAVE_TOKEN);
                localStorage.removeItem(CLAVE_SESION);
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
//Seguir archivos para agregar
//Select-String -Path pages\*.html,admin\*.html,scripts\*.js,scripts\*\*.js,src\*\*.js,database\schema.sql -Pattern "telefono" | ForEach-Object { "$($_.Filename):$($_.LineNumber)  $($_.Line.Trim())" }
//Agregar columna
//node -e "const D=require('better-sqlite3');const db=new D('./database/rollhaven.db');db.exec('ALTER TABLE usuario ADD COLUMN fecha_nacimiento TEXT')"