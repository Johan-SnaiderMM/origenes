// api/tts.js
// =========================================================================
// Función Serverless para Vercel — TTS Directo (sin Groq)
// Envía texto directamente a Azure Cognitive Services para síntesis de voz.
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

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Método no permitido. Solo POST.' });
    }

    const { texto, lang = 'es' } = req.body || {};

    if (!texto?.trim()) {
        return res.status(400).json({ error: "El campo 'texto' es obligatorio." });
    }

    const AZURE_SPEECH_KEY = process.env.AZURE_SPEECH_KEY;
    const AZURE_SPEECH_REGION = process.env.AZURE_SPEECH_REGION;

    if (!AZURE_SPEECH_KEY || !AZURE_SPEECH_REGION) {
        return res.status(500).json({ error: "Llaves de Azure TTS no configuradas en el entorno." });
    }

    let audioBase64 = null;

    try {
        const controller = new AbortController();
        const ttsTimeout = setTimeout(() => controller.abort(), 15000);

        // Escapar caracteres especiales para SSML XML
        const escapeEntities = (str) => str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

        // Dynamic SSML: switch voice based on language
        const voiceName = lang === 'en' ? 'en-US-JennyNeural' : 'es-CO-SalomeNeural';
        const xmlLang = lang === 'en' ? 'en-US' : 'es-CO';
        const ssml = `
            <speak version='1.0' xml:lang='${xmlLang}'>
                <voice name='${voiceName}'>
                    ${escapeEntities(texto)}
                </voice>
            </speak>`.trim();

        const ttsRes = await fetch(
            `https://${AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`,
            {
                method: "POST",
                headers: {
                    "Ocp-Apim-Subscription-Key": AZURE_SPEECH_KEY,
                    "Content-Type": "application/ssml+xml",
                    "X-Microsoft-OutputFormat": "audio-16khz-32kbitrate-mono-mp3",
                    "User-Agent": "Aruma-TTS-Serverless-Vercel",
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
            console.warn("[TTS Serverless] Azure devolvió estado:", ttsRes.status);
            return res.status(502).json({ error: `Azure TTS devolvió HTTP ${ttsRes.status}` });
        }
    } catch (error) {
        if (error.name === "AbortError") {
            return res.status(504).json({ error: "Timeout de 15s contactando Azure TTS." });
        }
        console.error("[TTS Serverless] Error:", error.message);
        return res.status(502).json({ error: "Error al contactar Azure TTS." });
    }

    return res.status(200).json({
        texto: texto,
        audioBase64: audioBase64,
        audioMime: audioBase64 ? "audio/mpeg" : null,
    });
}
