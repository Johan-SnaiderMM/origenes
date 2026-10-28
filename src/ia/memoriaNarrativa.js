let memoria = {
    momentoActual: null,
    fragmentos: [],
    indiceActual: 0,
};

export function iniciarMomento(momentoId, fragmentos) {
    memoria = {
        momentoActual: momentoId,
        fragmentos,
        indiceActual: 0,
    };
}

export function avanzarFragmento() {
    if (memoria.indiceActual < memoria.fragmentos.length - 1) {
        memoria.indiceActual++;
    }
}

export function obtenerEstadoNarrativo() {
    return memoria;
}

export function resetearMemoria() {
    memoria = {
        momentoActual: null,
        fragmentos: [],
        indiceActual: 0,
    };
}

