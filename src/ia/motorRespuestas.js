import { contextoUraba as contextoES } from "./contextoUraba";
import { contextoUraba as contextoEN } from "./contextoUraba_en";
import { estadoIA } from "./estadoIA";
import { guardarInteraccion, obtenerMemoria, aplicarContextoPrevio, setUltimaSugerencia } from "./memoriaConversacion";
import { consultarGroq } from "./services/groqService";

// 🌐 Selecciona la base de conocimiento según el idioma
function getContexto(lang = 'es') {
    return lang === 'en' ? contextoEN : contextoES;
}

// =====================================================
// 🧠 CONFIGURACIÓN GLOBAL
// =====================================================

const ESTILO_ARUMA = {
    es: [
        "Como guardiana de la memoria de esta hermosa región, te cuento que",
        "Adentrándonos en la historia de nuestro Urabá, es fascinante saber que",
        "Desde el corazón de la memoria colectiva, puedo decirte que",
        "Mira, analizando esos procesos históricos, descubrimos que",
        "Es una excelente pregunta. Lo que los registros nos dicen es que",
        "Para entender eso, debemos recordar que en Urabá",
    ],
    en: [
        "As guardian of this beautiful region's memory, let me tell you that",
        "Delving into the history of our Urabá, it's fascinating to know that",
        "From the heart of our collective memory, I can tell you that",
        "Looking at these historical processes, we discover that",
        "That's an excellent question. What the records tell us is that",
        "To understand that, we must remember that in Urabá",
    ],
};

const INTENCIONES = {
    es: {
        importancia: ["importante", "relevante", "trascendente", "impacto", "consecuencia", "significativo", "crucial"],
        causa: ["por que", "motivo", "razon", "causa", "origen", "fundamento"],
        proceso: ["como", "manera", "proceso", "desarrollo", "metodo", "procedimiento"],
        protagonistas: ["quien", "quienes", "lider", "participaron", "personajes", "figuras", "actores"],
        identidad: ["quien eres", "como te llamas", "tu nombre", "eres aruma", "identidad"],
        funciones: ["que puedes hacer", "cuales son tus funciones", "para que sirves", "capacidades", "habilidades"],
        tecnica: ["eres ia", "inteligencia artificial", "como funcionas", "como respondes", "tecnologia"],
    },
    en: {
        importancia: ["important", "relevant", "significant", "impact", "consequence", "crucial", "key"],
        causa: ["why", "reason", "cause", "origin", "foundation", "motive"],
        proceso: ["how", "way", "process", "development", "method", "procedure"],
        protagonistas: ["who", "leader", "participated", "characters", "figures", "actors", "people"],
        identidad: ["who are you", "your name", "are you aruma", "identity", "what are you"],
        funciones: ["what can you do", "your functions", "capabilities", "abilities", "what do you do"],
        tecnica: ["are you ai", "artificial intelligence", "how do you work", "how do you respond", "technology"],
    },
};

// Palabras vacías que la IA debe ignorar al buscar coincidencias (Stop Words)
const STOP_WORDS = {
    es: new Set([
        "el", "la", "los", "las", "un", "una", "unos", "unas",
        "de", "del", "a", "al", "en", "por", "para", "con", "sin", "sobre", "entre",
        "y", "o", "pero", "porque", "aunque", "como",
        "que", "cual", "cuales", "quien", "quienes",
        "este", "esta", "estos", "estas", "ese", "esa", "esos", "esas",
        "mi", "tu", "su", "mis", "tus", "sus",
        "es", "son", "fue", "fueron", "ser", "estar", "tiene", "tienen", "hace", "hacen",
    ]),
    en: new Set([
        "the", "a", "an", "is", "are", "was", "were", "be", "been", "being",
        "of", "in", "on", "at", "to", "for", "with", "from", "by", "about",
        "and", "or", "but", "because", "although", "as", "if",
        "that", "which", "who", "whom", "what",
        "this", "these", "those", "it", "its",
        "my", "your", "his", "her", "our", "their",
        "has", "have", "had", "do", "does", "did", "will", "would", "can", "could",
    ]),
};

// =====================================================
// 🚀 FUNCIÓN PRINCIPAL
// =====================================================

export async function responderPregunta(pregunta, idMomento, lang = 'es') {
    if (!pregunta) {
        return respuestaNoValida(lang);
    }

    let preguntaNormalizada = normalizarTexto(pregunta);

    // Inyectar contexto si la pregunta es una respuesta corta a una sugerencia o usa pronombres
    preguntaNormalizada = aplicarContextoPrevio(preguntaNormalizada);

    // Validar longitud después de aplicar contexto
    if (preguntaNormalizada.trim().length < 3) {
        return respuestaNoValida(lang);
    }

    // 🌐 DETECCIÓN DE IDIOMA (usa lang del contexto, con fallback a detección heurística)
    const patronesIngles = [/^(what|how|where|who|why|when|tell|is|are|can|do|could|would)\b/i, /\b(the|is|in|on|at|and|or|not|you|your|me|my)\b/i];
    const esIngles = lang === 'en' || patronesIngles.some(regex => regex.test(pregunta.trim()));

    const contexto = getContexto(lang);
    const momento = contexto.momentosHistoricos[idMomento];
    const memoria = obtenerMemoria();

    // 🧠 FASE DE PROCESAMIENTO (PENSAMIENTO INTERNO)
    const pensamiento = realizarRazonamiento(preguntaNormalizada, momento);
    if (esIngles) pensamiento.analisis = "English query detected. Responding in English.";
    console.log("Aruma Pensando:", pensamiento.analisis);

    // 🚀 INTENTO CON GROQ (API)
    try {
        let preguntaEnviada = pregunta;
        if (esIngles) {
            preguntaEnviada = `${pregunta}. (Please respond in English as the primary language)`;
        }

        // 🗺️ Construir contexto del momento histórico actual para que Groq sepa dónde está parada Aruma
        let contextoMomento = null;
        if (momento) {
            contextoMomento = {
                titulo: momento.titulo,
                periodo: momento.periodo,
                narracion: momento.narracion,
                hechosClave: momento.hechosClave,
                impacto: momento.impacto,
            };
        }

        const respuestaGroq = await consultarGroq(preguntaEnviada, memoria.preguntas, contextoMomento, false, lang);
        const res = construirYSintetizar(
            respuestaGroq.texto, "api_groq", pensamiento, pregunta, idMomento,
            { audioBase64: respuestaGroq.audioBase64, audioMime: respuestaGroq.audioMime }, lang
        );
        return { ...res, idioma: esIngles ? "en-US" : "es-ES" };
    } catch (error) {
        console.warn("API de Groq no disponible, usando motor local:", error.message);
    }

    // 🔍 SOPORTE BILINGÜE BÁSICO (Fallback Local — solo si Groq falló y lang=en)
    if (esIngles) {
        return manejarConsultaIngles(pregunta.toLowerCase(), pensamiento, pregunta, lang);
    }

    // 🔒 CONTROL NARRACIÓN ACTIVA
    if (estadoIA.narrando && estadoIA.rol !== "lider") {
        const msg = lang === 'en'
            ? "The narration is in progress. When it finishes, I'll gladly answer your question."
            : "La narración está en curso. Cuando termine, con gusto responderé tu pregunta.";
        return construirYSintetizar(msg, "control_narracion", pensamiento, pregunta, idMomento, {}, lang);
    }

    // 🧠 RESPUESTA REFERENCIAL
    if (esPreguntaReferencial(preguntaNormalizada, lang)) {
        const ultima = memoria.preguntas[memoria.preguntas.length - 1];
        if (ultima) {
            const prefix = lang === 'en' ? "Going back to the previous topic:" : "Retomando lo anterior:";
            return construirYSintetizar(
                `${prefix} ${ultima.respuesta}`,
                "memoria_contextual", pensamiento, pregunta, idMomento, {}, lang
            );
        }
    }

    // 🤖 IDENTIDAD Y FUNCIONES
    if (coincideIntencion("identidad", preguntaNormalizada, lang)) {
        const id = getContexto(lang).identidadAruma;
        if (lang === 'en') {
            return construirYSintetizar(
                "I am Aruma, the guardian of Urabá's memory. My purpose is to preserve and share the history, culture, and stories of this beautiful region with everyone who visits.",
                "identidad", pensamiento, pregunta, idMomento, {}, lang
            );
        }
        return construirYSintetizar(`${id.significado} ${id.proposito}`, "identidad", pensamiento, pregunta, idMomento, {}, lang);
    }

    if (coincideIntencion("funciones", preguntaNormalizada, lang)) {
        if (lang === 'en') {
            return construirYSintetizar(
                "I am a narrative intelligence. My purpose is to guide you through Urabá's history using immersive experiences, voice narration, and interactive knowledge.",
                "funciones", pensamiento, pregunta, idMomento, {}, lang
            );
        }
        const id = getContexto(lang).identidadAruma;
        return construirYSintetizar(`Soy una inteligencia narrativa. ${id.proposito}. Además, ${id.creación}`, "funciones", pensamiento, pregunta, idMomento, {}, lang);
    }

    // ⚙ EXPLICACIÓN TÉCNICA
    if (coincideIntencion("tecnica", preguntaNormalizada, lang)) {
        const msg = lang === 'en'
            ? "I work through a local semantic analysis process. First I break down your question into key concepts, then I search my Urabá knowledge base and finally synthesize a coherent response, all without external processors."
            : "Funciono mediante un proceso de análisis semántico local. Primero descompongo tu pregunta en conceptos clave, luego busco en mi base de conocimientos de Urabá y finalmente sintetizo una respuesta coherente, todo sin procesadores externos.";
        return construirYSintetizar(msg, "explicacion_tecnica", pensamiento, pregunta, idMomento, {}, lang);
    }

    // 🔎 BÚSQUEDA PRIORIZADA (Primero en el momento actual, luego global)
    if (momento) {
        const coincidenciaLocal = buscarCoincidenciaAvanzada(preguntaNormalizada, momento);
        if (coincidenciaLocal && !esNarracionCompleta(coincidenciaLocal, momento)) {
            return construirYSintetizar(
                generarRespuestaNatural(coincidenciaLocal, preguntaNormalizada, lang),
                "busqueda_semantica_local", pensamiento, pregunta, idMomento, {}, lang
            );
        }
    }

    // 🌎 BÚSQUEDA GLOBAL SEMÁNTICA
    const coincidenciaGlobal = buscarEnTodaLaBase(preguntaNormalizada, lang);
    if (coincidenciaGlobal) {
        return construirYSintetizar(
            generarRespuestaNatural(coincidenciaGlobal, preguntaNormalizada, lang),
            "busqueda_global", pensamiento, pregunta, idMomento, {}, lang
        );
    }

    // 🌎 FALLBACK INTELIGENTE
    return construirYSintetizar(
        respuestaFallback(momento, lang), "fallback", pensamiento, pregunta, idMomento, {}, lang
    );
}

// 💭 Función de Razonamiento (Simula el "pensar" de la IA)
function realizarRazonamiento(pregunta, momento) {
    const conceptos = pregunta.split(" ").filter(p => p.length > 4);
    let intencionProbable = "consulta_general";

    if (pregunta.includes("quien") || pregunta.includes("personaje")) intencionProbable = "identificar_personas";
    if (pregunta.includes("donde") || pregunta.includes("lugar")) intencionProbable = "geolocalizacion";
    if (pregunta.includes("porque") || pregunta.includes("causa")) intencionProbable = "analisis_causal";

    return {
        analisis: `Analizando pregunta sobre: [${conceptos.join(", ")}]. Intención detectada: ${intencionProbable}.`,
        estrategia: momento ? "Priorizando contexto del momento actual." : "Escaneando base de datos global de Urabá.",
        confianza: conceptos.length > 0 ? "Alta" : "Baja"
    };
}

function manejarConsultaIngles(preguntaLower, pensamiento, preguntaOriginal, lang = 'en') {
    let respuesta = "I can understand English! Although my main expertise is in Spanish, I can tell you that Urabá is a vital region in Colombia, famous for its banana plantations and its rich cultural diversity.";

    if (preguntaLower.includes("who are you") || preguntaLower.includes("your name")) {
        respuesta = "I am Aruma, the guardian of Urabá's memory. My purpose is to share the history and the stories of this beautiful land with you.";
    } else if (preguntaLower.includes("where") || preguntaLower.includes("location") || preguntaLower.includes("colombia")) {
        respuesta = "Urabá is located in the northwest of Colombia, right on the Caribbean coast. It's a strategic bridge between South and Central America.";
    } else if (preguntaLower.includes("banana") || preguntaLower.includes("economy")) {
        respuesta = "Bananas are the soul of our economy. Urabá is one of the most productive regions in the world, exporting high-quality fruit to many countries.";
    } else if (preguntaLower.includes("history") || preguntaLower.includes("story")) {
        respuesta = "Urabá has a complex and fascinating history, from the early indigenous tribes to the modern era of agricultural boom and resilience.";
    }

    const resultado = construirYSintetizar(respuesta, "idioma_ingles_local", pensamiento, preguntaOriginal, undefined, {}, lang);
    return { ...resultado, idioma: "en-US" };
}

function construirYSintetizar(texto, fuente, pensamiento, preguntaOriginal, idMomento, audioData = {}, lang = 'es') {
    // 💡 SUGERENCIA PROACTIVA (Solo si no es una respuesta corta o fallback)
    let textoFinal = texto;
    let sugerenciaDetectada = null;

    if (fuente !== "fallback" && fuente !== "identidad" && Math.random() > 0.3) {
        const sugerencia = obtenerPreguntaProactiva(idMomento, lang);
        if (sugerencia) {
            const connector = lang === 'en' ? "By the way," : "Por cierto,";
            textoFinal += `\n\n${connector} ${sugerencia.frase}`;
            sugerenciaDetectada = sugerencia.pregunta;
        }
    }

    // Actualizamos la sugerencia en memoria para resolver "sí/no" después
    setUltimaSugerencia(sugerenciaDetectada);

    const respuesta = {
        texto: textoFinal.charAt(0).toUpperCase() + textoFinal.slice(1),
        fuente,
        confianza: pensamiento.confianza,
        pensamiento: pensamiento.analisis,
        // Propagar audio del primer call a Groq (evita segunda llamada redundante)
        audioBase64: audioData.audioBase64 || null,
        audioMime: audioData.audioMime || null,
    };

    guardarInteraccion(preguntaOriginal, respuesta.texto);
    return respuesta;
}

function obtenerPreguntaProactiva(idMomento, lang = 'es') {
    const contexto = getContexto(lang);
    // Priorizamos el momento actual si existe
    let momento = idMomento ? contexto.momentosHistoricos[idMomento] : null;

    // Si el momento actual no tiene sugerencias, buscamos uno aleatorio
    if (!momento || !momento.preguntasSugeridas) {
        const ids = Object.keys(contexto.momentosHistoricos);
        const idAleatorio = ids[Math.floor(Math.random() * ids.length)];
        momento = contexto.momentosHistoricos[idAleatorio];
    }

    if (momento && momento.preguntasSugeridas) {
        const index = Math.floor(Math.random() * momento.preguntasSugeridas.length);
        const pregunta = momento.preguntasSugeridas[index];
        const frase = lang === 'en'
            ? `would you like to know... ${pregunta}?`
            : `¿te gustaría saber... ${pregunta}?`;
        return { frase, pregunta };
    }
    return null;
}

// =====================================================
// 🔹 FUNCIONES AUXILIARES
// =====================================================

// Algoritmo de Distancia de Levenshtein (Tolerancia a errores ortográficos)
function calcularDistancia(a, b) {
    const matriz = Array(b.length + 1).fill(null).map(() => Array(a.length + 1).fill(null));

    for (let i = 0; i <= a.length; i += 1) matriz[0][i] = i;
    for (let j = 0; j <= b.length; j += 1) matriz[j][0] = j;

    for (let j = 1; j <= b.length; j += 1) {
        for (let i = 1; i <= a.length; i += 1) {
            const indicador = a[i - 1] === b[j - 1] ? 0 : 1;
            matriz[j][i] = Math.min(
                matriz[j][i - 1] + 1, // inserción
                matriz[j - 1][i] + 1, // borrado
                matriz[j - 1][i - 1] + indicador // sustitución
            );
        }
    }
    return matriz[b.length][a.length];
}

function normalizarTexto(texto, filtrarStopWords = false, lang = 'es') {
    const limplio = texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^\w\s]/gi, '');

    if (!filtrarStopWords) return limplio;

    const stopSet = STOP_WORDS[lang] || STOP_WORDS.es;
    return limplio
        .split(" ")
        .filter(palabra => palabra.length > 0 && !stopSet.has(palabra))
        .join(" ");
}

function coincideIntencion(tipo, texto, lang = 'es') {
    const intentMap = INTENCIONES[lang] || INTENCIONES.es;
    if (!intentMap[tipo]) return false;
    return intentMap[tipo].some(p => texto.includes(p));
}

function esPreguntaReferencial(texto, lang = 'es') {
    if (lang === 'en') {
        return (
            texto.includes("that") ||
            texto.includes("previous") ||
            texto.includes("elaborate") ||
            texto.includes("more about") ||
            texto.includes("tell me more")
        );
    }
    return (
        texto.includes("eso") ||
        texto.includes("lo anterior") ||
        texto.includes("profundiza") ||
        texto.includes("mas sobre")
    );
}

function generarRespuestaNatural(frase, pregunta, lang = 'es') {
    const estilos = ESTILO_ARUMA[lang] || ESTILO_ARUMA.es;
    let introduccion = estilos[Math.floor(Math.random() * estilos.length)];

    if (lang === 'en') {
        if (pregunta.includes("why") || pregunta.includes("reason")) {
            introduccion = "The main reason is that";
        } else if (pregunta.includes("how")) {
            introduccion = "Here's how it happened:";
        } else if (pregunta.includes("who")) {
            introduccion = "Historical records point to";
        }
    } else {
        if (pregunta.includes("por que") || pregunta.includes("razon")) {
            introduccion = "La razón principal es que";
        } else if (pregunta.includes("como")) {
            introduccion = "Mira, esto sucedió así:";
        } else if (pregunta.includes("quien")) {
            introduccion = "Los registros históricos señalan a";
        }
    }

    return `${introduccion} ${frase.trim()}.`;
}

// 🔎 Motor semántico para un momento específico
function buscarCoincidenciaAvanzada(pregunta, momento) {
    const textoCompleto = Object.values(momento)
        .filter(v => typeof v === "string")
        .join(" ");

    const frases = textoCompleto.split(/[.?!]/);
    const palabras = pregunta.split(" ").filter(p => p.length > 3);

    let mejorFrase = null;
    let mayorPuntaje = 0;

    for (let frase of frases) {
        const fraseNormalizada = normalizarTexto(frase);
        let puntaje = 0;
        for (let palabra of palabras) {
            if (fraseNormalizada.includes(palabra)) {
                puntaje += palabra.length;
            }
        }
        if (puntaje > mayorPuntaje) {
            mayorPuntaje = puntaje;
            mejorFrase = frase;
        }
    }
    return mayorPuntaje > 0 ? mejorFrase.trim() : null;
}

function esNarracionCompleta(frase, momento) {
    return frase.includes(momento.narracion.substring(0, 40));
}

// New helper: Global search across ALL data in contextoUraba (With Fuzzy Search)
function buscarEnTodaLaBase(pregunta, lang = 'es') {
    // Extraemos palabras clave importantes ignorando Stop Words
    const preguntaLimpia = normalizarTexto(pregunta, true, lang);
    const palabras = preguntaLimpia.split(" ");

    if (palabras.length === 0) return null;

    let todasLasFrases = [];

    // Extract all strings from the entire context
    const extractStrings = (obj) => {
        for (let k in obj) {
            // Ignoramos la configuración de Aruma y los límites para que no los lea como respuestas de Urabá
            if (k === 'identidadAruma' || k === 'limitesDeRespuesta') continue;

            if (typeof obj[k] === "string") {
                todasLasFrases.push(...obj[k].split(/[.?!]/));
            } else if (typeof obj[k] === "object" && obj[k] !== null) {
                extractStrings(obj[k]);
            }
        }
    };
    extractStrings(getContexto(lang));

    let mejorFrase = null;
    let mayorPuntaje = 0;

    for (let frase of todasLasFrases) {
        if (!frase.trim()) continue;
        const fraseNormalizada = normalizarTexto(frase);
        const palabrasFrase = fraseNormalizada.split(" ");
        let puntaje = 0;

        for (const palabra of palabras) {
            let coincidenciaEncontrada = false;

            for (const palabraBD of palabrasFrase) {
                if (palabraBD.length < 3) continue;

                // Match exacto
                if (palabraBD === palabra || palabraBD.includes(palabra)) {
                    puntaje += palabra.length * 2;
                    coincidenciaEncontrada = true;
                    break;
                }

                // Fuzzy match (Tolerancia a 1 o 2 errores ortográficos dependiendo del largo)
                if (palabra.length >= 4) {
                    const tolerancia = palabra.length >= 6 ? 2 : 1;
                    const distancia = calcularDistancia(palabra, palabraBD);
                    if (distancia <= tolerancia) {
                        puntaje += (palabra.length - distancia) * 1.5; // Puntaje un poco menor que el exacto
                        coincidenciaEncontrada = true;
                        break;
                    }
                }
            }
            // Bonus si encontramos varias palabras clave en la misma frase
            if (coincidenciaEncontrada) puntaje += 2;
        }

        if (puntaje > mayorPuntaje) {
            mayorPuntaje = puntaje;
            mejorFrase = frase;
        }
    }

    // El umbral se ajusta dependiendo de la cantidad de palabras clave
    const umbral = palabras.length > 1 ? 5 : 8;
    return mayorPuntaje >= umbral ? mejorFrase.trim() : null;
}

function respuestaFallback(momento, lang = 'es') {
    if (momento) {
        return lang === 'en'
            ? `I don't have exact data on that, but during the period of ${momento.titulo}, ${momento.impacto}`
            : `No dispongo de un dato exacto sobre eso, pero en el periodo de ${momento.titulo}, ${momento.impacto}`;
    }
    return lang === 'en'
        ? "I don't have specific information on that topic, but I can help you explore the history and present of Urabá."
        : "No tengo información específica sobre ese tema, pero puedo ayudarte a explorar la historia y la actualidad de Urabá.";
}

function construirYGuardar(texto, fuente, confianza, preguntaOriginal) {
    const respuesta = {
        texto: texto.charAt(0).toUpperCase() + texto.slice(1),
        fuente,
        confianza,
    };

    guardarInteraccion(preguntaOriginal, respuesta.texto);

    return respuesta;
}

function respuestaNoValida(lang = 'es') {
    return {
        texto: lang === 'en'
            ? "Could you rephrase your question with a bit more detail?"
            : "¿Podrías formular tu pregunta con un poco más de detalle?",
        fuente: "validacion",
        confianza: "alta",
    };
}