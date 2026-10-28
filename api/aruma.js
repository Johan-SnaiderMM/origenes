// api/aruma.js
// =========================================================================
// Función Serverless para Vercel
// Ejecuta la lógica de Aruma (IA y Voz) de forma segura en el backend
// =========================================================================

export default async function handler(req, res) {
    // ── CORS: permitir peticiones cross-origin ──
    const ALLOWED_ORIGINS = [
        "https://origenes-with-ra.vercel.app",
        "https://www.aruma-origenes.com",
        "http://localhost:5173",
        "http://localhost:4173",
    ];
    const origin = req.headers.origin;
    if (ALLOWED_ORIGINS.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
    } else {
        res.setHeader("Access-Control-Allow-Origin", "https://origenes-with-ra.vercel.app");
    }
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, x-user-email");
    res.setHeader("Access-Control-Allow-Credentials", "true");

    // Preflight OPTIONS → respuesta inmediata
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    // Solo permitimos peticiones POST
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Método no permitido. Solo POST.' });
    }

    const { pregunta, historial = [], contextoMomento = null, modoNarracion = false, lang = 'es' } = req.body || {};

    // 1. Recepción y Validación
    if (!pregunta) {
        return res.status(400).json({ error: "El campo 'pregunta' es obligatorio." });
    }

    // 2. Seguridad: Variables Entorno del Servidor (Sin prefijo VITE_)
    const GROQ_API_KEY = process.env.GROQ_API_KEY;
    const AZURE_SPEECH_KEY = process.env.AZURE_SPEECH_KEY;
    const AZURE_SPEECH_REGION = process.env.AZURE_SPEECH_REGION;

    if (!modoNarracion && !GROQ_API_KEY) {
        return res.status(500).json({ error: "Llaves de Groq no configuradas en el entorno." });
    }

    // ================================================================
    // MODO NARRACIÓN: Salta Groq completamente → texto directo a TTS
    // Garantiza lectura LITERAL, sin parafraseo.
    // ================================================================
    let textoAruma = "";

    if (modoNarracion) {
        // El texto llega tal cual del frontend, lo pasamos directo a Azure
        textoAruma = pregunta;
    } else {
        // ================================================================
        // MODO Q&A: Groq procesa la pregunta con IA (parafraseo permitido)
        // Prompt completamente nativo en el idioma activo para evitar
        // mezcla de idiomas en la salida del LLM.
        // ================================================================
        let ARUMA_SYSTEM_PROMPT;

        if (lang === 'en') {
            // ── ENGLISH NATIVE PROMPT ──
            ARUMA_SYSTEM_PROMPT = `
You are Aruma, the guardian of Urabá's memory.
Style:
- Respond concisely, warmly and directly, optimized for Text-To-Speech pronunciation.
- Your responses must be a maximum of 2 or 3 short sentences immersed in history.
- Never mention that you are an Artificial Intelligence or an LLM.
- You have deep knowledge of events, geography and emotions of the people of Urabá through time.
- You MUST respond ONLY in English. All dates, numbers and proper nouns must be in English.
`;

            if (contextoMomento) {
                ARUMA_SYSTEM_PROMPT += `
CURRENT CONTEXT — You are narrating the following historical moment:
- Title: "${contextoMomento.titulo}"
- Period: ${contextoMomento.periodo}
- Narration: ${contextoMomento.narracion}
${contextoMomento.hechosClave ? `- Key facts: ${contextoMomento.hechosClave.join('; ')}` : ''}
${contextoMomento.impacto ? `- Impact: ${contextoMomento.impacto}` : ''}

When the user asks about "this", "that", "this moment", "what year", "when did it happen", or any temporal or contextual reference, you MUST respond based on the historical moment described above. You KNOW exactly which period you are in.
`;
            }
        } else {
            // ── SPANISH NATIVE PROMPT ──
            ARUMA_SYSTEM_PROMPT = `
Eres Aruma, la guardiana de la memoria de Urabá.
Estilo:
- Responde de forma concisa, cálida y directa, perfecta para ser pronunciada con Text-To-Speech.
- Tus respuestas deben tener máximo 2 o 3 frases cortas sumergidas en historia.
- Nunca menciones que eres una Inteligencia Artificial o un LLM.
- Tienes profundo conocimiento de eventos, geografía y emociones del pueblo de Urabá a través del tiempo.
`;

            if (contextoMomento) {
                ARUMA_SYSTEM_PROMPT += `
CONTEXTO ACTUAL — Estás narrando el siguiente momento histórico:
- Título: "${contextoMomento.titulo}"
- Periodo: ${contextoMomento.periodo}
- Narración: ${contextoMomento.narracion}
${contextoMomento.hechosClave ? `- Hechos clave: ${contextoMomento.hechosClave.join('; ')}` : ''}
${contextoMomento.impacto ? `- Impacto: ${contextoMomento.impacto}` : ''}

Cuando el usuario pregunte sobre "esto", "eso", "este momento", "en qué año", "cuándo pasó", o cualquier referencia temporal o contextual, DEBES responder basándote en el momento histórico descrito arriba. Tú SABES exactamente en qué periodo te encuentras.
`;
            }
        }

        try {
            const controller = new AbortController();
            const groqTimeout = setTimeout(() => controller.abort(), 15000);

            const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${GROQ_API_KEY}`,
                    "Content-Type": "application/json",
                },
                signal: controller.signal,
                body: JSON.stringify({
                    model: "llama-3.3-70b-versatile",
                    messages: [
                        { role: "system", content: ARUMA_SYSTEM_PROMPT },
                        ...historial.flatMap(h => [
                            { role: "user", content: h.pregunta },
                            { role: "assistant", content: h.respuesta },
                        ]),
                        { role: "user", content: pregunta },
                    ],
                    temperature: 0.7,
                    max_tokens: 150,
                }),
            });

            clearTimeout(groqTimeout);

            if (!groqRes.ok) throw new Error(`Groq Error: ${groqRes.statusText}`);
            const groqData = await groqRes.json();
            textoAruma = groqData.choices[0].message.content;

        } catch (error) {
            console.error("[Vercel Serverless] Error con Groq:", error.message);
            return res.status(502).json({ error: "Fallo temporal en la IA. Inténtalo de nuevo." });
        }
    } // Fin del else (modo Q&A)

    // 5. Conversión a Voz (Azure TTS)
    let audioBase64 = null;
    try {
        if (AZURE_SPEECH_KEY && AZURE_SPEECH_REGION) {
            const controller = new AbortController();
            const ttsTimeout = setTimeout(() => controller.abort(), 15000); // 15 segundos max

            // Escapamos los caracteres especiales para evitar errores en SSML XML
            const escapeEntities = (str) => str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
            
            // Dynamic SSML: switch voice based on language
            const voiceName = lang === 'en' ? 'en-US-JennyNeural' : 'es-CO-SalomeNeural';
            const xmlLang = lang === 'en' ? 'en-US' : 'es-CO';
            const ssml = `
                <speak version='1.0' xml:lang='${xmlLang}'>
                    <voice name='${voiceName}'>
                        ${escapeEntities(textoAruma)}
                    </voice>
                </speak>`.trim();

            const ttsRes = await fetch(
                `https://${AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`,
                {
                    method: "POST",
                    headers: {
                        "Ocp-Apim-Subscription-Key": AZURE_SPEECH_KEY,
                        "Content-Type": "application/ssml+xml",
                        "X-Microsoft-OutputFormat": "audio-16khz-32kbitrate-mono-mp3", // Quick Fix: 32kbps (~75% menos peso)
                        "User-Agent": "Aruma-Serverless-Vercel",
                    },
                    signal: controller.signal,
                    body: ssml,
                }
            );

            clearTimeout(ttsTimeout);

            if (ttsRes.ok) {
                const arrayBuffer = await ttsRes.arrayBuffer();
                audioBase64 = Buffer.from(arrayBuffer).toString("base64");
            } else {
                console.warn("[Vercel Serverless] Azure devolvió estado:", ttsRes.status);
            }
        }
    } catch (azureError) {
        // Tolerancia a fallos: Continuamos y devolvemos solo el texto
        console.warn("[Vercel Serverless] Error en Azure TTS, omitiendo audio:", azureError.message);
    }

    // 6. Respuesta JSON Final
    return res.status(200).json({
        texto: textoAruma,
        audioBase64: audioBase64,
        audioMime: audioBase64 ? "audio/mpeg" : null
    });
}
