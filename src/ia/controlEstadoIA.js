// src/ia/controlEstadoIA.js

import { estadoIA } from "./estadoIA";

export function iniciarRecorrido({ modo, rol, codigoGrupo = null }) {
    estadoIA.modo = modo;
    estadoIA.rol = rol;
    estadoIA.codigoGrupo = codigoGrupo;
    estadoIA.participantes = rol === "lider" ? 1 : estadoIA.participantes;
}

export function cambiarMomento(idMomento) {
    estadoIA.momentoActual = idMomento;
    
    if (!estadoIA.momentosVisitados.includes(idMomento)) {
        estadoIA.momentosVisitados.push(idMomento);
    }
}

export function iniciarNarracion() {
    estadoIA.narrando = true;
}

export function detenerNarracion() {
    estadoIA.narrando = false;
}

export function actualizarParticipantes(total) {
    estadoIA.participantes = total;
}
