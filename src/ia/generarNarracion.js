import { contextoUraba as contextoES } from "./contextoUraba";
import { contextoUraba as contextoEN } from "./contextoUraba_en";
import { humanizeTexto } from "./humanizeTexto";
import { registrarMomento, obtenerContextoNarrativo } from "./memoriaNarrativa";

import { dividirNarracion } from "./dividirNarracion";

export function generarNarracion(idMomento, lang = 'es') {
    const contexto = lang === 'en' ? contextoEN : contextoES;
    const momento = contexto.momentosHistoricos[idMomento];

    if (!momento) {
        return {
            titulo: lang === 'en' ? "Unknown moment" : "Momento desconocido",
            textoCompleto: lang === 'en' ? "No information is available for this moment." : "No hay información disponible para este momento.",
            fragmentos: [],
        };
    }

    const contextoPrevio = obtenerContextoNarrativo();

    let introduccion = "";

    if (contextoPrevio.ultimoMomento) {
        introduccion = lang === 'en'
            ? `Continuing from what we saw in ${contextoPrevio.ultimoMomento}, `
            : `Como continuación de lo que vimos en ${contextoPrevio.ultimoMomento}, `;
    }

    const textoCompleto = `
    ${introduccion}${momento.narracion}
`.trim();
    const textoHumanizado = humanizeTexto(textoCompleto);

    registrarMomento(momento);

    return {
        titulo: momento.titulo,
        textoCompleto: textoHumanizado,
        fragmentos: dividirNarracion(textoHumanizado),
    };
}
