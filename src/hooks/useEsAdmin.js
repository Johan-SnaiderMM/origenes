// ¿La cuenta es de administrador? Lo responde el servidor: el navegador no lleva ninguna lista.
// Solo sirve para mostrar u ocultar la interfaz; cada acción se vuelve a comprobar en el servidor.
import { useEffect, useState } from "react";
import { apiFetch } from "../utils/api";

let consulta = null; // { token, promesa }: una sola petición por sesión

function consultar(token) {
    if (consulta?.token !== token) {
        const promesa = apiFetch("/api/auth/yo")
            .then(async (res) => {
                if (res.status === 401 || res.status === 403) return { esAdmin: false, sesionVencida: true };
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return { esAdmin: (await res.json()).es_admin === true, sesionVencida: false };
            })
            .catch(() => {
                consulta = null; // se vuelve a intentar en la próxima pantalla
                return { esAdmin: false, sesionVencida: false };
            });
        consulta = { token, promesa };
    }
    return consulta.promesa;
}

// esAdmin es null mientras se consulta.
export function useEsAdmin() {
    const token = localStorage.getItem("authToken");
    const [respuesta, setRespuesta] = useState(null);

    useEffect(() => {
        if (!token) return;
        let vigente = true;
        consultar(token).then((r) => { if (vigente) setRespuesta({ token, ...r }); });
        return () => { vigente = false; };
    }, [token]);

    // Queda el correo pero no el token: la sesión se venció
    if (!token) return { esAdmin: false, sesionVencida: Boolean(localStorage.getItem("userEmail")) };
    if (respuesta?.token !== token) return { esAdmin: null, sesionVencida: false };
    return { esAdmin: respuesta.esAdmin, sesionVencida: respuesta.sesionVencida };
}
