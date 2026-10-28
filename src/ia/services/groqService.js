// src/ia/services/groqService.js
//
// ARQUITECTURA SEGURA: Este módulo ya NO llama directamente a Groq ni a Azure.
// Actúa como proxy del frontend hacia el endpoint /api/aruma del servidor Express,
// donde las claves de API viven como variables de entorno de servidor (process.env).
//
// Contrato del endpoint /api/aruma:
//   POST http://localhost:3000/api/aruma
//   Body:  { pregunta: string, historial: Array<{pregunta, respuesta}>, contextoMomento: object|null }
//   Response: { texto: string, audioBase64: string|null, audioMime: string|null }

import { apiFetch } from "../../utils/api";

const ARUMA_ENDPOINT = "/api/aruma";

/**
 * consultarGroq
 * Mantiene la misma firma pública que el módulo anterior para no romper
 * los componentes que ya lo importan (VisorEscena360, motorRespuestas, etc.).
 *
 * @param {string} pregunta  - Texto de la pregunta o narración de escena.
 * @param {Array}  historial - Array de { pregunta, respuesta } para contexto conversacional.
 * @param {object|null} contextoMomento - Información del momento histórico actual (titulo, periodo, narracion).
 * @param {boolean} modoNarracion - Si true, salta Groq y envía texto directo a Azure TTS (lectura literal).
 * @returns {Promise<{ texto: string, audioBase64: string|null, audioMime: string|null }>}
 */
export async function consultarGroq(pregunta, historial = [], contextoMomento = null, modoNarracion = false, lang = 'es') {
    if (!pregunta?.trim()) {
        throw new Error("[groqService] La pregunta no puede estar vacía.");
    }

    const controller = new AbortController();
    // Timeout total de 30s para cubrir Groq (≤20s) + Azure TTS (≤15s) con margen
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
        const response = await apiFetch(ARUMA_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({ pregunta, historial, contextoMomento, modoNarracion, lang }),
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            // Intentar leer el cuerpo de error del servidor
            let mensajeError = `Error del servidor: HTTP ${response.status}`;
            try {
                const errorData = await response.json();
                mensajeError = errorData.error || mensajeError;
            } catch {
                // El cuerpo puede no ser JSON, ignorar
            }
            throw new Error(mensajeError);
        }

        // { texto, audioBase64, audioMime }
        return await response.json();

    } catch (error) {
        clearTimeout(timeoutId);

        if (error.name === "AbortError") {
            throw new Error("[groqService] Tiempo de espera agotado (30s). El servidor tardó demasiado.");
        }

        console.error("[groqService] Error al contactar /api/aruma:", error.message);
        throw error;
    }
}
