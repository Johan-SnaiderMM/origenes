// src/ia/services/ttsService.js
// =========================================================================
// Servicio TTS DIRECTO — Bypass total de Groq
// Envía texto al endpoint /api/tts que va DIRECTO a Azure Cognitive Services.
// El texto se lee TAL CUAL, sin pasar por ningún LLM.
// =========================================================================

import { apiFetch } from "../../utils/api";

const TTS_ENDPOINT = "/api/tts";

/**
 * sintetizarVozAzure
 * Envía texto directamente a Azure TTS vía el backend, sin pasar por Groq.
 * Garantiza lectura literal, sin parafraseo.
 *
 * @param {string} texto - Texto exacto a sintetizar como audio.
 * @returns {Promise<{ texto: string, audioBase64: string, audioMime: string }>}
 */
export async function sintetizarVozAzure(texto, lang = 'es') {
    if (!texto?.trim()) {
        throw new Error("[ttsService] El texto no puede estar vacío.");
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    try {
        const response = await apiFetch(TTS_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({ texto, lang }),
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            let msg = `Error TTS: HTTP ${response.status}`;
            try {
                const errorData = await response.json();
                msg = errorData.error || msg;
            } catch { /* ignore */ }
            throw new Error(msg);
        }

        const data = await response.json();

        // ── Validación estricta: garantizar que el audio URI sea construible ──
        if (!data.audioBase64 || typeof data.audioBase64 !== "string" || data.audioBase64.length < 100) {
            console.warn("[ttsService] Respuesta sin audio válido, devolviendo solo texto.");
            return {
                texto: data.texto || texto,
                audioBase64: null,
                audioMime: null,
            };
        }

        return {
            texto: data.texto || texto,
            audioBase64: data.audioBase64,
            audioMime: data.audioMime || "audio/mpeg",
        };

    } catch (error) {
        clearTimeout(timeoutId);

        if (error.name === "AbortError") {
            throw new Error("[ttsService] Timeout de 20s. Azure TTS tardó demasiado.");
        }

        console.error("[ttsService] Error al contactar /api/tts:", error.message);
        throw error;
    }
}
