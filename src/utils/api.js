// Wrapper de fetch que antepone la URL del backend automáticamente
let API_BASE = import.meta.env.VITE_API_URL || "";

// FIX: Bypass el backend antiguo que está caído (origenes-priv) 
// Forzamos a que use rutas relativas para que Vercel enrute al server.js integrado
if (API_BASE.includes("origenes-priv.vercel.app")) {
    API_BASE = "";
}

export function apiFetch(path, options = {}) {
    const token = localStorage.getItem("authToken");
    const headers = { ...(options.headers || {}) };
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }
    return fetch(`${API_BASE}${path}`, { ...options, headers });
}
