// ============================================================
// 🎙 NarratorIA — Panel Presentacional de Aruma (Refactorizado)
//
// Responsabilidades:
//   1. Mostrar subtítulos/texto de la narración (recibido por props)
//   2. Gestionar el chat de Preguntas & Respuestas con Aruma
//
// AUDIO: Delegado 100% al audioController.js (singleton global).
//   - La narración de escena es disparada por VisorEscena360 → /api/tts.
//   - El Q&A usa motorRespuestas (Groq para texto) + sintetizarVozAzure
//     para audio. consultarGroq NO se importa aquí.
//   - NO existe audioRef ni new Audio() en este componente.
// ============================================================

import { useCallback, useEffect, useRef, useState } from "react";
import { responderPregunta } from "../ia/motorRespuestas";
import { useRecorrido } from "../context/useRecorrido";
import { useLanguage } from "../context/LanguageContext";
import { sintetizarVozAzure } from "../ia/services/ttsService";
import { stopAudio, playAudio } from "../audio/audioController";
import arumaImg from "../assets/aruma.png";

// Alturas de las barras de audio decorativas
const AUDIO_BAR_HEIGHTS = [1, 2, 3, 4, 5, 2, 4, 3, 1];

function SubtitlesBox({ texto, reproduciendo, scrollContainerRef, t }) {
    const hasText = Boolean(texto);

    return (
        <div className="narrator-subtitles" role="status" aria-live="polite">
            {/* Badge identificador */}
            <span className="narrator-subtitles__badge" aria-hidden="true">
                {t("narrator.badge")}
            </span>

            <div ref={scrollContainerRef} className="narrator-subtitles__box">
                {/* Barras de audio animadas (solo cuando está reproduciendo) */}
                {reproduciendo && (
                    <div className="narrator-subtitles__audio-bars" aria-hidden="true">
                        {AUDIO_BAR_HEIGHTS.map((h, i) => (
                            <div
                                key={i}
                                className="narrator-subtitles__bar"
                                style={{
                                    height: `${h * 5}px`,
                                    animationDelay: `${i * 0.12}s`,
                                }}
                            />
                        ))}
                    </div>
                )}

                {/* Texto narrado o placeholder */}
                <p
                    className={`narrator-subtitles__text ${!hasText ? "narrator-subtitles__text--placeholder" : ""
                        }`}
                >
                    {hasText
                        ? texto
                        : t("narrator.placeholder")}
                </p>
            </div>
        </div>
    );
}

// ---- Sub-componente: Input de preguntas ----
function QAInput({ activo, pregunta, onChangePregunta, onEnviar, t }) {
    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey && activo && pregunta.trim()) {
            e.preventDefault();
            onEnviar();
        }
    };

    return (
        <div className={`narrator-qa ${!activo ? "narrator-qa--disabled" : ""}`}>
            <div className="narrator-qa__inner">
                <span className="narrator-qa__label">
                    {t("narrator.ask_label")}
                </span>

                <div className="narrator-qa__row">
                    <textarea
                        className="narrator-qa__input custom-scrollbar"
                        value={pregunta}
                        onChange={(e) => onChangePregunta(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={
                            activo
                                ? t("narrator.input_placeholder")
                                : t("narrator.wait")
                        }
                        disabled={!activo}
                        aria-label="Campo de pregunta para Aruma"
                        rows={2}
                        style={{ resize: "none" }}
                    />

                    <button
                        className="narrator-qa__submit-btn"
                        onClick={onEnviar}
                        disabled={!activo || !pregunta.trim()}
                        aria-label="Enviar pregunta"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2.5}
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                            />
                        </svg>
                        {t("narrator.submit")}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ---- Componente principal ----
export default function NarratorIA({ text, idMomento, permitirAudio, onNarracionTerminada }) {
    const [reproduciendo, setReproduciendo] = useState(false);
    const [pregunta, setPregunta] = useState("");
    const [textoMostrado, setTextoMostrado] = useState("");
    const [pensando, setPensando] = useState(false);
    const { modo, esLider, currentSubtitle, setSubtitle } = useRecorrido();
    const { t, lang } = useLanguage();
    const scrollContainerRef = useRef(null);
    const typewriterRef = useRef(null); // Ref al interval de la máquina de escribir
    const userScrolledRef = useRef(false); // Detectar si el usuario scrolleó manualmente

    // ── Auto-scroll inteligente: solo anclar al fondo si el usuario NO scrolleó ──
    useEffect(() => {
        if (scrollContainerRef.current && !userScrolledRef.current) {
            scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
        }
    }, [textoMostrado]);

    // ── Detectar scroll manual del usuario ──
    useEffect(() => {
        const el = scrollContainerRef.current;
        if (!el) return;

        const handleScroll = () => {
            // Si el usuario está cerca del fondo (< 40px), mantener auto-scroll
            const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 5;
            userScrolledRef.current = !nearBottom;
        };

        el.addEventListener('scroll', handleScroll);
        return () => el.removeEventListener('scroll', handleScroll);
    }, []);

    // ── Lógica de Sincronización de Subtítulos (Líder -> Acompañantes) ──
    const actualizarSubtitulos = useCallback((nuevoTexto) => {
        setTextoMostrado(nuevoTexto);
        if (modo === "grupo" && esLider) {
            setSubtitle(nuevoTexto);
        }
    }, [modo, esLider, setSubtitle]);

    // Acompañantes escuchan los subtítulos del líder
    useEffect(() => {
        if (modo === "grupo" && !esLider && currentSubtitle !== undefined) {
            setTextoMostrado(currentSubtitle);
        }
    }, [modo, esLider, currentSubtitle]);

    // ── Limpiar SOLO la máquina de escribir (sin tocar audio) ──
    // Se usa cuando llega texto nuevo desde EventScene.
    // El audio lo maneja EventScene, NO lo matamos aquí.
    const limpiarTypewriter = useCallback(() => {
        if (typewriterRef.current) {
            clearInterval(typewriterRef.current);
            typewriterRef.current = null;
        }
    }, []);

    // ── Abortar TODO (typewriter + audio) ──
    // Solo se usa cuando el usuario hace una pregunta.
    const abortarTodo = useCallback(() => {
        limpiarTypewriter();
        stopAudio();
        setReproduciendo(false);
    }, [limpiarTypewriter]);

    // ── Efecto "Máquina de Escribir": mostrar texto letra por letra ──
    useEffect(() => {
        if (!text) return;

        // Reset: limpiar typewriter anterior (NO audio — EventScene lo controla)
        limpiarTypewriter();
        actualizarSubtitulos("");
        userScrolledRef.current = false; // Reset auto-scroll al cambiar de texto
        let charIndex = 0;

        typewriterRef.current = setInterval(() => {
            charIndex++;
            const parcial = text.slice(0, charIndex);
            actualizarSubtitulos(parcial);

            if (charIndex >= text.length) {
                clearInterval(typewriterRef.current);
                typewriterRef.current = null;
                if (onNarracionTerminada) onNarracionTerminada();
            }
        }, 30);

        return () => {
            if (typewriterRef.current) {
                clearInterval(typewriterRef.current);
                typewriterRef.current = null;
            }
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [text]);

    // ── Manejar pregunta al Aruma ──
    const manejarPregunta = useCallback(async () => {
        const textoPregunta = pregunta.trim();
        if (!textoPregunta || pensando) return;

        // ✅ Abortar narración activa (typewriter + audio) al preguntar
        abortarTodo();

        setPensando(true);
        setReproduciendo(false);
        userScrolledRef.current = false; // Reset auto-scroll para la respuesta
        actualizarSubtitulos(t("narrator.thinking"));

        try {
            const resultado = await responderPregunta(textoPregunta, idMomento, lang);
            actualizarSubtitulos(resultado.texto);
            setPregunta("");

            let audioBase64 = resultado.audioBase64;
            let audioMime = resultado.audioMime;

            if (!audioBase64) {
                try {
                    const respuestaTTS = await sintetizarVozAzure(resultado.texto, lang);
                    audioBase64 = respuestaTTS.audioBase64;
                    audioMime = respuestaTTS.audioMime;
                } catch {
                    // TTS falló, continuamos sin audio
                }
            }

            if (audioBase64) {
                setReproduciendo(true);
                playAudio(audioBase64, audioMime, {
                    onEnded: () => setReproduciendo(false),
                    onError: () => setReproduciendo(false),
                });
            }
        } catch (error) {
            actualizarSubtitulos(t("narrator.error"));
            setReproduciendo(false);
        } finally {
            setPensando(false);
        }
    }, [pregunta, idMomento, pensando, actualizarSubtitulos, abortarTodo]);

    // ── Limpieza al desmontar ──
    useEffect(() => {
        return () => abortarTodo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ── Render ────────────────────────────────────────────────
    return (
        <div className="narrator-card">
            <div className="narrator-card__avatar-container">
                <img src={arumaImg} alt="Aruma" className="narrator-card__avatar" />
                <div className="narrator-card__status-dot"></div>
            </div>

            {/* Cuadro de subtítulos */}
            <SubtitlesBox texto={textoMostrado} reproduciendo={reproduciendo} scrollContainerRef={scrollContainerRef} t={t} />

            {/* Input de preguntas (Oculto para acompañantes en grupo) */}
            {(!(modo === "grupo" && !esLider)) && (
                <QAInput
                    activo={!pensando && !reproduciendo}
                    t={t}
                    pregunta={pregunta}
                    onChangePregunta={setPregunta}
                    onEnviar={manejarPregunta}
                />
            )}

            {modo === "grupo" && !esLider && (
                <div className="companion-sync-msg">
                    {t("narrator.synced")}
                </div>
            )}
        </div>
    );
}
