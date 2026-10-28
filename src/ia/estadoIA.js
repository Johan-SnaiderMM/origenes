// src/ia/estadoIA.js

/**
* Estado central de la IA
* Controla el contexto actual del recorrido
*/

export const estadoIA = {
    // Contexto histórico
    momentoActual: null, // id del momento histórico
    momentosVisitados: [],
    
    // Modo de uso
    modo: "individual", // "individual" | "grupo"
    rol: "oyente", // "lider" | "oyente"
    
    // Estado narrativo
    narrando: false,
    
    // Grupo
    codigoGrupo: null,
    participantes: 1,
};
