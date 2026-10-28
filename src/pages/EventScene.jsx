import { useState, useCallback, useEffect, useRef } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useParams, useNavigate } from "react-router-dom";
import { apiFetch } from "../utils/api";

import { useRecorrido } from "../context/useRecorrido";
import Navbar from "../components/Navbar";
import NarratorIA from "../components/NarratorIA";
import { stopAudio, playAudio } from "../audio/audioController";
import VisorEscena360 from "../components/VisorEscena360";
import { HISTORICAL_DATA as HISTORICAL_DATA_ES, ROUTE_TO_MODULE_MAP } from "../data/historicalData";
import { HISTORICAL_DATA as HISTORICAL_DATA_EN } from "../data/historicalData_en";

import { contextoUraba as contextoES } from "../ia/contextoUraba";
import { contextoUraba as contextoEN } from "../ia/contextoUraba_en";
import hitosES from "../data/historiaUraba.json";
import hitosEN from "../data/historiaUraba_en.json";
import { resetearMemoria } from "../ia/memoriaNarrativa";
import { consultarGroq } from "../ia/services/groqService";
import { sintetizarVozAzure } from "../ia/services/ttsService";

import "../styles/eventScene.css";

import GroupReactions from "../components/GroupReactions";

// ── Mapa inverso: índice de módulo → ID de ruta numérico ──
// HISTORICAL_DATA[0] = 'uraba-indigena' = route 1, etc.
const MODULE_INDEX_TO_ROUTE_ID = Object.fromEntries(
  Object.entries(ROUTE_TO_MODULE_MAP).map(([routeId, moduleId]) => {
    const modIdx = HISTORICAL_DATA_ES.findIndex(m => m.id === moduleId);
    return [modIdx, Number(routeId)];
  })
);

// ---- Componente principal ----
export default function EventScene() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { modo, esLider, currentMomentId, setCurrentMomentId, currentSceneIndex, setCurrentSceneIndex, groupId } = useRecorrido();
  const { t, lang } = useLanguage();
  
  const HISTORICAL_DATA = lang === 'en' ? HISTORICAL_DATA_EN : HISTORICAL_DATA_ES;
  const hitos = lang === 'en' ? hitosEN : hitosES;

  const [hotspotsActivos, setHotspotsActivos] = useState(false);
  const [cmsDynIndex, setCmsDynIndex] = useState(0);
  const [staticSceneIndex, setStaticSceneIndex] = useState(0);
  const [staticModuleIndex, setStaticModuleIndex] = useState(0);
  const moduleInitRef = useRef(true); // true durante la carga inicial

  // ═══════════════════════════════════════════════════════════
  // 🎙 SUBTÍTULOS DINÁMICOS: textoAruma
  // Estado central que almacena lo que Aruma DICE y la UI MUESTRA.
  // Se actualiza después de que Groq genera la narración.
  // ═══════════════════════════════════════════════════════════
  const [textoAruma, setTextoAruma] = useState("");
  const requestIdRef = useRef(0);

  // ── Detectar si es un momento CMS (id = "cms-3") o estático (id = "1") ──
  const isCMS = typeof id === "string" && id.startsWith("cms-");
  const cmsId = isCMS ? Number(id.replace("cms-", "")) : null;
  const idNumerico = isCMS ? null : Number(id);

  // ── Estado para momentos dinámicos del CMS ──
  const [cmsMomento, setCmsMomento] = useState(null);
  const [loading, setLoading] = useState(isCMS);

  // 🔄 Redirección si el grupo se cierra
  useEffect(() => {
    if ((modo === "grupo" && !groupId) || (modo === null)) {
      navigate("/");
    }
  }, [modo, groupId, navigate]);

  // 🔄 Fetch del momento CMS desde la API
  useEffect(() => {
    if (!isCMS || !cmsId) return;

    const fetchCMS = async () => {
      setLoading(true);
      try {
        const res = await apiFetch(`/api/momentos/${cmsId}`);
        if (res.ok) {
          const data = await res.json();
          setCmsMomento(data);
        }
      } catch (err) {
        console.error("[EventScene] Error cargando momento CMS:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCMS();
  }, [isCMS, cmsId]);

  // ── Datos del momento (estático vs CMS) ──
  const contextoLang = lang === 'en' ? contextoEN : contextoES;
  const momento = isCMS ? null : contextoLang.momentosHistoricos[idNumerico];
  const hitoInteractivo = isCMS ? null : hitos.find(h => h.id === idNumerico);

  // Para CMS: usar datos del momento completo
  const cmsEscenas = cmsMomento?.escenas || [];
  const tituloFinal = isCMS
    ? cmsMomento?.titulo
    : momento?.titulo;

  // Derivar el módulo 360 (solo para estáticos)
  const moduleId360 = isCMS ? null : (ROUTE_TO_MODULE_MAP[idNumerico] || null);

  // Resolver el módulo estático para extraer la escena activa
  const staticModule = !isCMS
    ? HISTORICAL_DATA[staticModuleIndex]
    : null;
  const staticScene = staticModule?.escenas?.[staticSceneIndex];

  // Contexto MACRO: datos generales de la época
  const contextoMacro = isCMS
    ? (cmsMomento?.contexto_narrativo || cmsMomento?.titulo || "")
    : (momento?.narracion || "");

  // Contexto MICRO: la escena específica que el usuario está viendo AHORA
  const escenaCmsActiva = cmsEscenas[cmsDynIndex] || cmsEscenas[0];
  const contextoMicro = isCMS
    ? (escenaCmsActiva?.narracion || escenaCmsActiva?.nombre_escena || t('event.unexplored'))
    : (staticScene?.narracion || momento?.narracion || "");

  const puntosClave = isCMS ? [] : (hitoInteractivo?.puntosClave || []);

  // Al cambiar de momento (época por URL), resetear hotspots, escena y módulo
  useEffect(() => {
    setHotspotsActivos(false);
    setStaticSceneIndex(0);
    moduleInitRef.current = true; // marcamos que estamos inicializando
    // Resolver módulo inicial basado en el id de la ruta
    if (moduleId360) {
      const idx = HISTORICAL_DATA.findIndex(m => m.id === moduleId360);
      setStaticModuleIndex(idx !== -1 ? idx : 0);
    } else {
      setStaticModuleIndex(0);
    }
    // Defer: marcar inicialización completa después del render
    const timer = setTimeout(() => { moduleInitRef.current = false; }, 100);
    return () => clearTimeout(timer);
  }, [id, moduleId360]);

  // ═══════════════════════════════════════════════════════════
  // 🧠 DIRECTOR DE ESCENA: Groq genera narración → TTS → UI
  //
  // Flujo:
  //   1. Lee contexto frío de la DB (contexto_narrativo / narracion)
  //   2. Envía a Groq como prompt → Groq genera texto inmersivo
  //   3. /api/aruma devuelve { texto, audioBase64, audioMime }
  //   4. textoAruma se actualiza con el texto generado (subtítulos)
  //   5. playAudio reproduce el audio sintetizado
  //
  // Fallback: Si Groq falla → texto crudo + sintetizarVozAzure directo
  // ═══════════════════════════════════════════════════════════
  const narrationKey = isCMS ? `cms-${cmsId}-${cmsDynIndex}-${cmsMomento?.id || 'loading'}` : `static-${idNumerico}-${staticModuleIndex}-${staticSceneIndex}`;

  useEffect(() => {
    // Si es CMS y aún no ha cargado el momento, esperar
    if (isCMS && !cmsMomento) return;

    // Necesitamos al menos uno de los dos contextos para narrar
    const textoValido = (contextoMacro + contextoMicro).trim();
    if (!textoValido || textoValido.length < 10) {
      setTextoAruma(t('event.no_info'));
      return;
    }

    const thisRequestId = ++requestIdRef.current;
    stopAudio();
    setTextoAruma(t('event.observing'));

    const generarNarracion = async () => {
      // ══════════════════════════════════════════════════════
      // 🔑 REGLA ANTI-ALUCINACIÓN para momentos CMS:
      //   - Sin narración → silencio (mensaje informativo)
      //   - Narración corta (< 300 chars) → lectura TEXTUAL vía /api/tts
      //   - Narración sustancial (≥ 300 chars) → Groq con prompt estricto
      // ══════════════════════════════════════════════════════
      if (isCMS) {
        const narCms = (escenaCmsActiva?.narracion || "").trim();

        // Sin narración → no leer nada
        if (!narCms) {
          if (thisRequestId !== requestIdRef.current) return;
          setTextoAruma(escenaCmsActiva?.nombre_escena || t('event.no_desc'));
          setHotspotsActivos(true);
          return;
        }

        // Narración corta → lectura textual, SIN Groq
        if (narCms.length < 300) {
          if (thisRequestId !== requestIdRef.current) return;
          setTextoAruma(narCms);
          setHotspotsActivos(true);
          try {
            const tts = await sintetizarVozAzure(narCms, lang);
            if (thisRequestId === requestIdRef.current && tts.audioBase64) {
              playAudio(tts.audioBase64, tts.audioMime);
            }
          } catch { /* TTS falló, el texto ya está en pantalla */ }
          return;
        }
      }

      // ══════════════════════════════════════════════════════
      // Prompt con restricciones estrictas anti-alucinación
      // ══════════════════════════════════════════════════════
      const promptNarracion = lang === 'en'
        ? `Act as Aruma, the guardian of Urabá's memory.
MACRO-CONTEXT (Current era): ${contextoMacro || "Era without historical context."}
MICRO-CONTEXT (The exact place the user is viewing RIGHT NOW): ${contextoMicro}

STRICT INSTRUCTIONS:
- Narrate ONLY with the information provided above. DO NOT invent data, dates, names or events not in the context.
- If information is scarce, make a brief and faithful narration. Never fill with assumptions.
- Maximum 2 short, engaging paragraphs.
- Do not use asterisks, emojis or Markdown formatting.
- You MUST respond ONLY in English.`
        : `Actúa como Aruma, la guardiana de la memoria de Urabá.
MACRO-CONTEXTO (La época actual): ${contextoMacro || "Época sin contexto histórico."}
MICRO-CONTEXTO (El lugar exacto que el usuario está viendo AHORA MISMO): ${contextoMicro}

INSTRUCCIONES ESTRICTAS:
- Narra SOLO con la información proporcionada arriba. NO inventes datos, fechas, nombres ni eventos que no aparezcan en el contexto.
- Si la información es escasa, haz una narración breve y fiel. Nunca rellenes con suposiciones.
- Máximo 2 párrafos cortos y atrapantes.
- No uses asteriscos, emojis ni formato Markdown.`;

      // Construir contexto del momento para que Groq sepa dónde está Aruma
      const contextoMomento = isCMS
        ? { titulo: cmsMomento?.titulo || "Momento histórico", narracion: contextoMicro }
        : momento
          ? { titulo: momento.titulo, periodo: momento.periodo, narracion: momento.narracion }
          : null;

      try {
        // Groq genera texto + Azure sintetiza audio → todo en un solo round-trip
        const respuesta = await consultarGroq(promptNarracion, [], contextoMomento, false, lang);

        // Si el requestId cambió durante el fetch, esta respuesta es obsoleta
        if (thisRequestId !== requestIdRef.current) return;

        const textoGenerado = respuesta.texto || contextoMicro;
        setTextoAruma(textoGenerado);
        setHotspotsActivos(true);

        // Reproducir audio que viene incluido en la respuesta de /api/aruma
        if (respuesta.audioBase64) {
          playAudio(respuesta.audioBase64, respuesta.audioMime);
        }
      } catch (error) {
        if (thisRequestId !== requestIdRef.current) return;
        console.error("[EventScene] Error Groq narración:", error.message);

        // Fallback: mostrar texto crudo del micro-contexto y enviar directo a Azure TTS
        setTextoAruma(contextoMicro);
        setHotspotsActivos(true);

        try {
          const tts = await sintetizarVozAzure(contextoMicro, lang);
          if (thisRequestId === requestIdRef.current && tts.audioBase64) {
            playAudio(tts.audioBase64, tts.audioMime);
          }
        } catch {
          // TTS también falló, continuamos sin audio
        }
      }
    };

    generarNarracion();

    // Cleanup: invalidar si se dispara una nueva narración antes de terminar
    return () => { requestIdRef.current++; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [narrationKey]);

  // 👑 Líder: Cuando el moduleIndex cambia (por botón Momento Anterior/Siguiente),
  // navegar a la URL correspondiente para que el grupo se sincronice.
  useEffect(() => {
    // No navegar durante la inicialización del módulo (al cargar la página)
    if (moduleInitRef.current) return;
    if (modo !== "grupo" || !esLider || isCMS) return;

    const routeId = MODULE_INDEX_TO_ROUTE_ID[staticModuleIndex];
    if (routeId && routeId !== idNumerico) {
      stopAudio();
      resetearMemoria();
      navigate(`/event/${routeId}`);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staticModuleIndex]);

  // 👑 Líder: Avisar al servidor cuál momento está viendo
  useEffect(() => {
    if (modo === "grupo" && esLider && id) {
      const momentIdToSync = isCMS ? id : idNumerico;
      if (momentIdToSync) setCurrentMomentId(momentIdToSync, 0);
    }
  }, [id, idNumerico, isCMS, modo, esLider, setCurrentMomentId]);

  // 👑 Líder: Avisar al servidor cuál escena está viendo (dentro del momento)
  useEffect(() => {
    if (modo !== "grupo" || !esLider) return;
    const sceneIdx = isCMS ? cmsDynIndex : staticSceneIndex;
    setCurrentSceneIndex(sceneIdx);
  }, [staticSceneIndex, cmsDynIndex, isCMS, modo, esLider, setCurrentSceneIndex]);

  // 👥 Acompañante: Seguir al líder — cambio de momento
  useEffect(() => {
    if (modo !== "grupo" || esLider) return;
    if (currentMomentId === null && groupId) {
      navigate("/map");
    } else if (currentMomentId !== null) {
      const currentRouteId = isCMS ? id : idNumerico;
      // eslint-disable-next-line eqeqeq
      if (currentMomentId != currentRouteId) {
        navigate(`/event/${currentMomentId}`);
      }
    }
  }, [currentMomentId, id, idNumerico, isCMS, modo, esLider, navigate, groupId]);

  // 👥 Acompañante: Seguir al líder — cambio de escena
  useEffect(() => {
    if (modo !== "grupo" || esLider) return;
    if (currentSceneIndex === undefined || currentSceneIndex === null) return;
    if (isCMS) {
      setCmsDynIndex(currentSceneIndex);
    } else {
      setStaticSceneIndex(currentSceneIndex);
    }
  }, [currentSceneIndex, modo, esLider, isCMS]);

  // Solo el líder (o el modo solo) puede disparar el audio
  const puedeReproducirAudio = modo === "solo" || (modo === "grupo" && esLider);

  // Handler centralizado para navegar de vuelta al mapa
  const handleVolverAlMapa = useCallback(() => {
    stopAudio();
    resetearMemoria();
    if (modo === "grupo" && esLider) {
      setCurrentMomentId(null, 0);
    }
    navigate("/map");
  }, [navigate, modo, esLider, setCurrentMomentId]);

  // ── Estado de carga ──
  if (loading) {
    return (
      <div className="event-scene flex items-center justify-center min-h-screen bg-ar-animated">
        <div className="event-loading-container">
          <div className="event-loading-spinner" />
          <p className="event-loading-text">{t('event.loading')}</p>
        </div>
      </div>
    );
  }

  // Si ningún dato existe (guard después de hooks)
  if (!momento && !hitoInteractivo && !cmsMomento) {
    return (
      <div className="event-scene flex items-center justify-center min-h-screen bg-ar-animated">
        <div className="event-notfound-container">
          <span className="event-notfound-icon">🏛️</span>
          <h2 className="event-notfound-title">{t('event.not_found_title')}</h2>
          <p className="event-notfound-text">{t('event.not_found_text')}</p>
          <button className="event-notfound-btn" onClick={() => navigate("/map")}>
            ← {t('event.back_to_map')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="event-scene flex flex-col min-h-screen bg-ar-animated text-stone-800 selection:bg-emerald-500/30">
      {/* ── Barra de navegación superior ── */}
      <Navbar
        onBack={handleVolverAlMapa}
        backLabel={t('event.back_to_map')}
        subtitulo={tituloFinal}
        modo={modo}
      />

      {/* ── Dashboard: Flex 2 columnas (Visor 70% | Aruma 30%) ── */}
      <main className="event-scene__dashboard">

        {/* 1. Columna Izquierda: Contenedor del Visor 360 (solo visual) */}
        <section className="event-scene__visor-container">
          <VisorEscena360
            initialModuleId={moduleId360}
            dynamicScenes={isCMS ? cmsEscenas : null}
            dynIndex={cmsDynIndex}
            setDynIndex={setCmsDynIndex}
            sceneIndex={staticSceneIndex}
            setSceneIndex={setStaticSceneIndex}
            moduleIndex={staticModuleIndex}
            setModuleIndex={setStaticModuleIndex}
            className="w-full h-full"
            modo={modo}
            esLider={esLider}
          />
          {/* Esquinas decorativas */}
          <div className="event-scene__ar-corner event-scene__ar-corner--tl" aria-hidden="true" />
          <div className="event-scene__ar-corner event-scene__ar-corner--tr" aria-hidden="true" />
          <div className="event-scene__ar-corner event-scene__ar-corner--bl" aria-hidden="true" />
          <div className="event-scene__ar-corner event-scene__ar-corner--br" aria-hidden="true" />
        </section>

        {/* 2. Columna Derecha: Panel de Aruma */}
        <aside className="event-scene__aruma-panel flex flex-col">
          {/* Header: Estado de Aruma */}
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-300/50 shrink-0">
            <h2 className="text-stone-700 text-xs uppercase tracking-widest font-bold flex items-center gap-2">
              <span>{t('event.assistant_label')}</span>
            </h2>
            <div className="flex gap-1 items-center">
              <span className="text-[10px] text-stone-600 font-medium">{t('event.online')}</span>
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse ring-2 ring-emerald-600/20"></span>
            </div>
          </div>
          {/* Área de Lectura + Chat: flex-1 para expandir, overflow para contener */}
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 pt-12 break-words whitespace-pre-wrap">
            <NarratorIA
              text={textoAruma}
              idMomento={isCMS ? cmsId : idNumerico}
              permitirAudio={puedeReproducirAudio}
              onNarracionTerminada={() => setHotspotsActivos(true)}
            />
          </div>
        </aside>

      </main>

      {/* 🎭 Reacciones de grupo (solo visible en modo grupo) */}
      <GroupReactions />

      <footer className="w-full border-t border-stone-300/40 py-6 mt-auto bg-transparent">
        <p className="text-center text-stone-600 text-sm font-medium tracking-wide">
          © 2026 <span className="text-stone-800 font-bold">{t('event.footer')}</span>
        </p>
      </footer>
    </div>
  );
}
