// server.js
import "dotenv/config"; // Carga .env → process.env ANTES que cualquier otra cosa
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { createClient } from "@libsql/client";
import comunidadRoutes from "./api/comunidadRoutes.js";
import authRoutes from "./api/authRoutes.js";
import momentosRoutes from "./api/momentosRoutes.js";
import groupRoutes from "./api/groupRoutes.js";
import { verificarToken, tokenOpcional } from "./utils/authMiddleware.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IS_VERCEL = !!process.env.VERCEL;
const app = express();

// 🛑 CORS — debe ir ANTES de todo para que incluso los crashes envíen los headers
const ALLOWED_ORIGINS = [
    "https://origenes-with-ra.vercel.app",
    "http://localhost:5173",
    "http://localhost:4173",
];

// Middleware raw que siempre añade CORS headers, incluso ante crashes
app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (ALLOWED_ORIGINS.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
    } else {
        res.setHeader("Access-Control-Allow-Origin", "https://origenes-with-ra.vercel.app");
    }
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, x-user-email");
    res.setHeader("Access-Control-Allow-Credentials", "true");
    if (req.method === "OPTIONS") return res.sendStatus(200);
    next();
});

app.use(cors({ origin: ALLOWED_ORIGINS, credentials: true }));
app.use(express.json());

// =====================================================
// 🛡️ RATE LIMITER IN-MEMORY (para Aruma y TTS)
// 3 requests por minuto por IP
// =====================================================
const rateLimitMap = new Map();
const RATE_LIMIT = 3;
const RATE_WINDOW = 60000; // 1 minuto

function checkRateLimit(identifier) {
    const now = Date.now();
    const entry = rateLimitMap.get(identifier) || { count: 0, resetAt: now + RATE_WINDOW };

    if (now > entry.resetAt) {
        entry.count = 0;
        entry.resetAt = now + RATE_WINDOW;
    }

    entry.count++;
    rateLimitMap.set(identifier, entry);

    return entry.count <= RATE_LIMIT;
}

// Limpieza periódica del mapa (cada 5 min) para evitar memory leaks
setInterval(() => {
    const now = Date.now();
    for (const [key, val] of rateLimitMap) {
        if (now > val.resetAt) rateLimitMap.delete(key);
    }
}, 300000);

// =====================================================
// 🗄️ CONFIGURACIÓN DE BASE DE DATOS (Turso Cloud)
// =====================================================
const db = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN,
});

// ── Inicialización de esquema (async) ──
async function initDB() {
    await db.batch([
        `CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            rol TEXT,
            municipio TEXT,
            institucion TEXT
        )`,
        `CREATE TABLE IF NOT EXISTS groups (
            id TEXT PRIMARY KEY,
            leader_id INTEGER,
            current_moment_id TEXT,
            current_scene_index INTEGER DEFAULT 0,
            current_subtitle TEXT,
            is_active INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS aportes_comunidad (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            autor TEXT DEFAULT 'Anónimo',
            texto_relato TEXT NOT NULL,
            imagen_url TEXT,
            likes INTEGER DEFAULT 0,
            fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS comentarios_comunidad (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            post_id INTEGER NOT NULL,
            parent_id INTEGER DEFAULT NULL,
            autor TEXT DEFAULT 'Anónimo',
            texto_comentario TEXT NOT NULL,
            imagen_url TEXT,
            likes INTEGER DEFAULT 0,
            fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (post_id) REFERENCES aportes_comunidad(id) ON DELETE CASCADE,
            FOREIGN KEY (parent_id) REFERENCES comentarios_comunidad(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS momentos_historicos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            titulo TEXT NOT NULL,
            admin_email TEXT,
            lat REAL DEFAULT 0,
            lng REAL DEFAULT 0,
            periodo_inicio TEXT DEFAULT 'Actualidad',
            periodo_fin TEXT DEFAULT 'Actualidad',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS escenas_detalles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            momento_id INTEGER NOT NULL,
            nombre_escena TEXT NOT NULL,
            imagen_url TEXT,
            narracion TEXT,
            orden INTEGER DEFAULT 1,
            FOREIGN KEY (momento_id) REFERENCES momentos_historicos(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS likes_posts (
            post_id INTEGER NOT NULL,
            user_email TEXT NOT NULL,
            PRIMARY KEY (post_id, user_email),
            FOREIGN KEY (post_id) REFERENCES aportes_comunidad(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS likes_comentarios (
            comentario_id INTEGER NOT NULL,
            user_email TEXT NOT NULL,
            PRIMARY KEY (comentario_id, user_email),
            FOREIGN KEY (comentario_id) REFERENCES comentarios_comunidad(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS reportes_comunidad (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tipo TEXT NOT NULL CHECK(tipo IN ('post', 'comentario')),
            target_id INTEGER NOT NULL,
            motivo TEXT NOT NULL,
            detalle TEXT,
            reporter_email TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS group_members (
            group_id TEXT NOT NULL,
            user_email TEXT NOT NULL,
            last_heartbeat DATETIME DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (group_id, user_email),
            FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS audit_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            admin_email TEXT NOT NULL,
            action TEXT NOT NULL,
            target_type TEXT,
            target_id INTEGER,
            details TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS notifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_email TEXT NOT NULL,
            tipo TEXT NOT NULL,
            message TEXT NOT NULL,
            related_post_id INTEGER,
            is_read INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS group_reactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            group_id TEXT NOT NULL,
            user_email TEXT NOT NULL,
            emoji TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
        )`,
    ], "write");

    // ── Migraciones incrementales (safe, idempotent) ──
    const migrations = [
        "ALTER TABLE comentarios_comunidad ADD COLUMN imagen_url TEXT",
        "ALTER TABLE aportes_comunidad ADD COLUMN estado TEXT DEFAULT 'visible'",
        "ALTER TABLE comentarios_comunidad ADD COLUMN estado TEXT DEFAULT 'visible'",
        "ALTER TABLE users ADD COLUMN correo_verificado INTEGER DEFAULT 0",
        "ALTER TABLE users ADD COLUMN token_verificacion TEXT",
        "ALTER TABLE users ADD COLUMN reset_token TEXT",
        "ALTER TABLE users ADD COLUMN reset_token_expires INTEGER",
        "ALTER TABLE aportes_comunidad ADD COLUMN user_email TEXT",
        "ALTER TABLE comentarios_comunidad ADD COLUMN user_email TEXT",
        "ALTER TABLE comentarios_comunidad ADD COLUMN fecha_editado TEXT",
        "ALTER TABLE aportes_comunidad ADD COLUMN fecha_editado TEXT",
        "ALTER TABLE groups ADD COLUMN leader_id INTEGER",
    ];
    for (const sql of migrations) {
        try { await db.execute(sql); } catch { /* ya existe */ }
    }

    // Poda: eliminar comentarios de nivel 3+
    await db.execute(`
        DELETE FROM comentarios_comunidad
        WHERE parent_id IN (
            SELECT id FROM comentarios_comunidad WHERE parent_id IS NOT NULL
        )
    `);

    // Índice único para reportes
    try {
        await db.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_reporte_unico ON reportes_comunidad(tipo, target_id, reporter_email)");
    } catch { /* ya existe */ }

    // Migración: agregar columna current_scene_index a groups (idempotente)
    try {
        await db.execute("ALTER TABLE groups ADD COLUMN current_scene_index INTEGER DEFAULT 0");
    } catch { /* ya existe */ }

    console.log("✅ Esquema Turso inicializado correctamente.");
}

// Top-level await (ESM)
await initDB();

// =====================================================
// 💬 RUTAS DE COMUNIDAD (Muro interactivo)
// =====================================================
app.use("/api/comunidad", comunidadRoutes(db, verificarToken, tokenOpcional));

// =====================================================
// 🔑 RUTAS DE AUTENTICACIÓN (Registro + Verificación)
// =====================================================
app.use("/api/auth", authRoutes(db, verificarToken));

// =====================================================
// 🏛️ RUTAS DE MOMENTOS HISTÓRICOS (CMS)
// =====================================================
app.use("/api/momentos", momentosRoutes(db, verificarToken));

// =====================================================
// 🌐 RUTAS DE EXPLORACIÓN EN GRUPO (REST Polling)
// =====================================================
app.use("/api/groups", groupRoutes(db, verificarToken));

// =====================================================
// 🎙️ ENDPOINT DE NARRACIÓN (Existente)
// =====================================================

function buildCuesFromText(text) {
    const sentences = text.replace(/\s+/g, " ").split(/(?<=[.!?])\s+/).filter(Boolean);
    return sentences.map((s, i) => {
        const start = i * 4;
        return {
            start,
            end: start + Math.max(2.5, Math.min(6, s.split(" ").length * 0.4)),
            text: s.trim(),
        };
    });
}

app.post("/narration", (req, res) => {
    try {
        const { text } = req.body || {};
        if (!text) return res.status(400).json({ error: "text required" });
        const audioUrl = fs.existsSync(path.join(PUBLIC_DIR, "Audios", "Caperucita.mp3"))
            ? `/public/Audios/Caperucita.mp3` : null;
        return res.json({ audio: audioUrl, cues: buildCuesFromText(text) });
    } catch (err) {
        return res.status(500).json({ error: "server error" });
    }
});

// =====================================================
// 🤖 ENDPOINT ARUMA: Groq (texto) → Azure TTS (audio)
// Las claves NUNCA salen del servidor (sin prefijo VITE_)
// =====================================================

// System prompt base para Aruma
const ARUMA_BASE_PROMPT = `
Eres Aruma, la guardiana de la memoria de Urabá.
Responde de forma concisa, cálida y directa, perfecta para ser pronunciada con Text-To-Speech.
IMPORTANTE:
- Tus respuestas deben tener máximo 2 o 3 frases cortas sumergidas en historia.
- Nunca menciones que eres una Inteligencia Artificial o un LLM.
- Tienes profundo conocimiento de eventos, geografía y emociones del pueblo de Urabá a través del tiempo.
- REGLA ESTRICTA: NUNCA inventes datos, fechas, nombres de personas ni eventos que NO estén explícitamente en el contexto proporcionado. Si no tienes suficiente información, di algo breve y honesto como "Este lugar guarda memorias que aún no han sido registradas."
`;

app.post("/api/aruma", async (req, res) => {
    // Rate limit: 3 preguntas por minuto por IP
    const clientIP = req.headers["x-forwarded-for"] || req.ip || "unknown";
    if (!checkRateLimit(`aruma:${clientIP}`)) {
        return res.status(429).json({
            error: "Demasiadas preguntas. Espera un momento antes de volver a preguntar.",
            retryAfter: 60
        });
    }

    const { pregunta, historial = [], contextoMomento = null, lang = 'es' } = req.body || {};

    if (!pregunta) {
        return res.status(400).json({ error: "El campo 'pregunta' es requerido." });
    }

    // ── 1. VALIDAR CLAVES DE SERVIDOR ──────────────────────────────────────
    const GROQ_API_KEY = process.env.GROQ_API_KEY;
    const AZURE_SPEECH_KEY = process.env.AZURE_SPEECH_KEY;
    const AZURE_SPEECH_REGION = process.env.AZURE_SPEECH_REGION;

    if (!GROQ_API_KEY) {
        return res.status(500).json({ error: "GROQ_API_KEY no configurada en el servidor." });
    }

    // ── 1.5 CONSTRUIR SYSTEM PROMPT DINÁMICO ─────────────────────────────
    let systemPrompt = ARUMA_BASE_PROMPT;
    if (contextoMomento) {
        systemPrompt += `
CONTEXTO ACTUAL — Estás narrando el siguiente momento histórico:
- Título: "${contextoMomento.titulo}"
- Periodo: ${contextoMomento.periodo}
- Narración: ${contextoMomento.narracion}
${contextoMomento.hechosClave ? `- Hechos clave: ${contextoMomento.hechosClave.join('; ')}` : ''}
${contextoMomento.impacto ? `- Impacto: ${contextoMomento.impacto}` : ''}

Cuando el usuario pregunte sobre "esto", "eso", "este momento", "en qué año", "cuándo pasó", o cualquier referencia temporal o contextual, DEBES responder basándote en el momento histórico descrito arriba. Tú SABES exactamente en qué periodo te encuentras.
`;
    }

    // Force English responses when lang is 'en'
    if (lang === 'en') {
        systemPrompt += `\nCRITICAL: You MUST respond ONLY in English. You are narrating for an English-speaking audience. Translate any Spanish context into natural English.`;
    }

    // ── 2. LLAMADA A GROQ (con timeout de 20s) ─────────────────────────────
    let textoAruma;
    try {
        const controller = new AbortController();
        const groqTimeout = setTimeout(() => controller.abort(), 20000);

        const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${GROQ_API_KEY}`,
                "Content-Type": "application/json",
            },
            signal: controller.signal,
            body: JSON.stringify({
                // Groq retira modelos de vez en cuando: GROQ_MODEL permite cambiarlo sin tocar código
                model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
                messages: [
                    { role: "system", content: systemPrompt },
                    // Reinyectar historial para mantener contexto conversacional
                    ...historial.flatMap(h => [
                        { role: "user", content: h.pregunta },
                        { role: "assistant", content: h.respuesta },
                    ]),
                    { role: "user", content: pregunta },
                ],
                temperature: 0.4,
                // Es un modelo que razona: ese razonamiento gasta tokens y no debe llegar a la respuesta
                reasoning_effort: "low",
                include_reasoning: false,
                max_completion_tokens: 1024,
            }),
        });

        clearTimeout(groqTimeout);

        if (!groqRes.ok) {
            const err = await groqRes.json();
            throw new Error(err.error?.message || "Error en la API de Groq");
        }

        const groqData = await groqRes.json();
        textoAruma = groqData.choices[0].message.content?.trim();
        if (!textoAruma) throw new Error("Groq devolvió una respuesta vacía");

    } catch (groqError) {
        console.error("[Aruma] Error en Groq:", groqError.message);
        return res.status(502).json({ error: "No se pudo obtener respuesta de Groq.", detalle: groqError.message });
    }

    // ── 3. AZURE TTS (dynamic voice based on lang) ────────────────────────
    // Si Azure no está configurado o falla, devolvemos texto igualmente (graceful degradation).
    let audioBase64 = null;

    if (AZURE_SPEECH_KEY && AZURE_SPEECH_REGION) {
        try {
            const voiceName = lang === 'en' ? 'en-US-JennyNeural' : 'es-CO-SalomeNeural';
            const xmlLang = lang === 'en' ? 'en-US' : 'es-CO';
            const ssml = `
                <speak version='1.0' xml:lang='${xmlLang}'>
                    <voice name='${voiceName}'>
                        ${textoAruma.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}
                    </voice>
                </speak>`.trim();

            const controller = new AbortController();
            const ttsTimeout = setTimeout(() => controller.abort(), 15000);

            const ttsRes = await fetch(
                `https://${AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`,
                {
                    method: "POST",
                    headers: {
                        "Ocp-Apim-Subscription-Key": AZURE_SPEECH_KEY,
                        "Content-Type": "application/ssml+xml",
                        "X-Microsoft-OutputFormat": "audio-16khz-128kbitrate-mono-mp3",
                        "User-Agent": "OrigenesTTS",
                    },
                    signal: controller.signal,
                    body: ssml,
                }
            );

            clearTimeout(ttsTimeout);

            if (!ttsRes.ok) {
                throw new Error(`Azure TTS HTTP ${ttsRes.status}: ${await ttsRes.text()}`);
            }

            const audioBuffer = Buffer.from(await ttsRes.arrayBuffer());
            audioBase64 = audioBuffer.toString("base64");

        } catch (azureError) {
            // Degradación elegante: el texto llegará igual, sin audio sintetizado
            console.warn("[Aruma] Azure TTS falló (el texto sigue disponible):", azureError.message);
        }
    } else {
        console.warn("[Aruma] Azure TTS no configurado (AZURE_SPEECH_KEY / AZURE_SPEECH_REGION ausentes). Solo texto.");
    }

    // ── 4. RESPUESTA AL FRONTEND ────────────────────────────────────────────
    return res.json({
        texto: textoAruma,
        audioBase64: audioBase64,          // string base64 MP3 | null si Azure falló/no configurado
        audioMime: audioBase64 ? "audio/mpeg" : null,
    });
});
// =====================================================
// 🎙️ ENDPOINT TTS DIRECTO (Bypass Groq → Azure TTS puro)
// Narración LITERAL: el texto entra y sale como audio, sin IA.
// =====================================================
app.post("/api/tts", async (req, res) => {
    // Rate limit: 3 requests por minuto por IP
    const clientIP = req.headers["x-forwarded-for"] || req.ip || "unknown";
    if (!checkRateLimit(`tts:${clientIP}`)) {
        return res.status(429).json({
            error: "Demasiadas solicitudes de audio. Espera un momento.",
            retryAfter: 60
        });
    }

    const { texto, lang = 'es' } = req.body || {};

    if (!texto || !texto.trim()) {
        return res.status(400).json({ error: "El campo 'texto' es requerido." });
    }

    const AZURE_SPEECH_KEY = process.env.AZURE_SPEECH_KEY;
    const AZURE_SPEECH_REGION = process.env.AZURE_SPEECH_REGION;

    if (!AZURE_SPEECH_KEY || !AZURE_SPEECH_REGION) {
        return res.status(500).json({ error: "Azure TTS no configurado en el servidor." });
    }

    let audioBase64 = null;
    try {
        const escapeEntities = (str) => str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        const voiceName = lang === 'en' ? 'en-US-JennyNeural' : 'es-CO-SalomeNeural';
        const xmlLang = lang === 'en' ? 'en-US' : 'es-CO';
        const ssml = `
            <speak version='1.0' xml:lang='${xmlLang}'>
                <voice name='${voiceName}'>
                    ${escapeEntities(texto.trim())}
                </voice>
            </speak>`.trim();

        const controller = new AbortController();
        const ttsTimeout = setTimeout(() => controller.abort(), 15000);

        const ttsRes = await fetch(
            `https://${AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`,
            {
                method: "POST",
                headers: {
                    "Ocp-Apim-Subscription-Key": AZURE_SPEECH_KEY,
                    "Content-Type": "application/ssml+xml",
                    "X-Microsoft-OutputFormat": "audio-16khz-128kbitrate-mono-mp3",
                    "User-Agent": "OrigenesTTS",
                },
                signal: controller.signal,
                body: ssml,
            }
        );

        clearTimeout(ttsTimeout);

        if (!ttsRes.ok) {
            throw new Error(`Azure TTS HTTP ${ttsRes.status}`);
        }

        const audioBuffer = Buffer.from(await ttsRes.arrayBuffer());
        audioBase64 = audioBuffer.toString("base64");

    } catch (azureError) {
        console.error("[TTS Directo] Error en Azure TTS:", azureError.message);
        return res.status(502).json({ error: "Error en la síntesis de voz." });
    }

    return res.json({
        texto: texto.trim(),
        audioBase64,
        audioMime: "audio/mpeg",
    });
});



app.get("/ping", (req, res) => res.send("ok"));

// ── Error handler global (garantiza CORS en respuestas 500) ──
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    const origin = req.headers.origin;
    if (origin) res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, x-user-email");
    console.error("[Server] Unhandled error:", err.message, err.stack);
    res.status(500).json({ error: "Internal server error" });
});

// ── Arranque local (sin Socket.io) ──
if (!IS_VERCEL) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () =>
        console.log(`✅ Server listening on http://localhost:${PORT}`)
    );
}

// ── Export para Vercel Serverless ──
export default app;
