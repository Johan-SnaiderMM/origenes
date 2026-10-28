import React, { useState, useRef, useEffect, Suspense } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, useTexture, useProgress } from '@react-three/drei';
import * as THREE from 'three';

// NOTA: Este componente es SOLO VISUAL. No importa servicios de audio ni TTS.
// Toda la lógica de narración vive centralizada en EventScene.jsx.
import { HISTORICAL_DATA } from '../data/historicalData';
import { stopAudio } from '../audio/audioController';

// ============================================
// COMPONENTE DE CARGA PREMIUM (SUSPENSE FALLBACK)
// Muestra un preview borroso de la imagen que se está cargando,
// con un anillo de progreso animado y shimmer effect.
// ============================================
const Loader = ({ previewUrl }) => {
  const { progress } = useProgress();
  const circumference = 2 * Math.PI * 40; // radio = 40
  const strokeOffset = circumference - (progress / 100) * circumference;

  return (
    <Html fullscreen>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        background: '#0a0a0a', overflow: 'hidden',
      }}>
        {/* Blurred preview background */}
        {previewUrl && (
          <img
            src={previewUrl}
            alt=""
            style={{
              position: 'absolute', inset: 0,
              width: '100%', height: '100%',
              objectFit: 'cover',
              filter: 'blur(30px) brightness(0.4) saturate(1.3)',
              transform: 'scale(1.15)',
              opacity: Math.min(1, progress / 20 + 0.3),
              transition: 'opacity 0.6s ease',
            }}
          />
        )}

        {/* Shimmer overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(105deg, transparent 40%, rgba(245,158,11,0.04) 45%, rgba(245,158,11,0.08) 50%, rgba(245,158,11,0.04) 55%, transparent 60%)',
          backgroundSize: '200% 100%',
          animation: 'visor-shimmer 2.5s ease-in-out infinite',
        }} />

        {/* Progress ring + percentage */}
        <div style={{
          position: 'relative', zIndex: 10,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', gap: '12px',
        }}>
          <svg width="100" height="100" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
            {/* Track */}
            <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(245,158,11,0.15)" strokeWidth="4" />
            {/* Progress */}
            <circle
              cx="50" cy="50" r="40" fill="none"
              stroke="url(#progressGradient)" strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeOffset}
              style={{ transition: 'stroke-dashoffset 0.3s ease' }}
            />
            <defs>
              <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#fb923c" />
              </linearGradient>
            </defs>
          </svg>
          {/* Percentage text centered on ring */}
          <span style={{
            position: 'absolute', top: '50%', left: '50%',
            transform: 'translate(-50%, calc(-50% - 6px))',
            color: '#fbbf24', fontWeight: 800, fontSize: '18px',
            fontFamily: "'Inter', 'Segoe UI', sans-serif",
            textShadow: '0 0 20px rgba(245,158,11,0.5)',
            letterSpacing: '-0.02em',
          }}>
            {`${progress.toFixed(0)}%`}
          </span>
          <span style={{
            color: 'rgba(245,158,11,0.7)', fontSize: '11px',
            fontWeight: 600, letterSpacing: '0.15em',
            textTransform: 'uppercase',
            fontFamily: "'Inter', 'Segoe UI', sans-serif",
          }}>
            Cargando escena
          </span>
        </div>
      </div>

      {/* Keyframe for shimmer */}
      <style>{`
        @keyframes visor-shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </Html>
  );
};

// ============================================
// SUB-COMPONENTE: HOTSPOT DE NAVEGACIÓN 3D
// ============================================
const NavigationHotspot = ({ position, label, onNavigate }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <group position={position}>
      <Html center zIndexRange={[100, 0]}>
        <button
          className="w-10 h-10 rounded-full bg-white/30 border-2 border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.8)] hover:scale-125 transition-all duration-300 cursor-pointer flex items-center justify-center group"
          onClick={onNavigate}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          title={label}
          aria-label={label}
        >
          <div className="w-4 h-4 bg-amber-400 rounded-full group-hover:bg-amber-300 transition-colors shadow-inner"></div>

          {/* Tooltip visible en hover */}
          <div className={`absolute top-12 left-1/2 -translate-x-1/2 w-max max-w-[200px] px-3 py-1.5 bg-black/80 backdrop-blur-md text-amber-50 text-xs font-semibold rounded transition-opacity pointer-events-none text-center tracking-wide border border-amber-500/30 ${hovered ? 'opacity-100' : 'opacity-0'}`}>
            {label}
          </div>
        </button>
      </Html>
    </group>
  );
};

// ============================================
// SUB-COMPONENTE: HOTSPOT 3D DINÁMICO (STREET VIEW)
// Círculo naranja brillante con animación pulse dentro del mundo 3D
// ============================================
const DynamicNavHotspot = ({ position, label, onNavigate, direction }) => {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  // Animación de pulso: escala oscilante
  useFrame(({ clock }) => {
    if (meshRef.current) {
      const pulse = 1 + Math.sin(clock.getElapsedTime() * 3) * 0.12;
      meshRef.current.scale.setScalar(hovered ? 1.3 : pulse);
    }
  });

  return (
    <group position={position}>
      {/* Esfera exterior (glow) */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.35, 32, 32]} />
        <meshBasicMaterial color="#f97316" transparent opacity={0.35} />
      </mesh>
      {/* Núcleo sólido */}
      <mesh>
        <sphereGeometry args={[0.18, 32, 32]} />
        <meshBasicMaterial color="#fb923c" />
      </mesh>
      {/* Anillo exterior */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.4, 0.45, 32]} />
        <meshBasicMaterial color="#fdba74" transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
      {/* Label + Click zone (via Html de drei) */}
      <Html center zIndexRange={[100, 0]}>
        <button
          className="w-14 h-14 rounded-full flex items-center justify-center cursor-pointer"
          onClick={onNavigate}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          title={label}
          aria-label={label}
          style={{ background: 'transparent', border: 'none' }}
        >
          {/* Chevron SVG */}
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={3} style={{ filter: 'drop-shadow(0 0 6px rgba(249,115,22,0.9))' }}>
            <path strokeLinecap="round" strokeLinejoin="round" d={direction === 'prev' ? 'M15 19l-7-7 7-7' : 'M9 5l7 7-7 7'} />
          </svg>
        </button>
        {/* Tooltip */}
        <div className={`absolute -bottom-8 left-1/2 -translate-x-1/2 px-3 py-1 bg-black/80 backdrop-blur-md text-amber-50 text-[10px] font-bold rounded tracking-widest uppercase pointer-events-none border border-orange-500/30 whitespace-nowrap transition-opacity ${ hovered ? 'opacity-100' : 'opacity-0'}`}>
          {label}
        </div>
      </Html>
    </group>
  );
};

// ============================================
// COMPONENTE VISUAL: ESFERA PANORÁMICA 360°
// ============================================
const TexturedSphere = ({ url, idKey }) => {
  const texture = useTexture(url);
  const materialRef = useRef(null);

  useEffect(() => {
    if (texture) {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
    }
  }, [texture]);

  // FIX CRÍTICO: key={idKey} en el mesh obliga al re-render de la textura
  return (
    <mesh key={idKey} scale={[-1, 1, 1]} rotation={[0, -Math.PI / 2, 0]}>
      <sphereGeometry args={[500, 60, 40]} />
      <meshBasicMaterial 
        ref={materialRef}
        map={texture} 
        side={THREE.BackSide}
      />
    </mesh>
  );
};

// ============================================
// HELPER PURO: resolver índice de módulo (fuera del componente = sin re-renders)
// ============================================
function resolveModuleIndex(moduleId) {
  if (!moduleId) return 0;
  const idx = HISTORICAL_DATA.findIndex(m => m.id === moduleId);
  return idx !== -1 ? idx : 0;
}

// ============================================
// VISTA PRINCIPAL: VISOR ESCENA 360 (SOLO VISUAL)
//
// Responsabilidades exclusivas:
//   1. Renderizar la esfera panorámica 360° (Canvas + Three.js)
//   2. Gestionar hotspots de navegación intra-módulo
//   3. Navegación entre módulos (modo estático)
//   4. Navegación street-view (modo dinámico CMS)
//   5. Fullscreen
//
// NO maneja: audio, TTS, narración, subtítulos.
// Toda esa lógica vive centralizada en EventScene.jsx.
// ============================================
export default function VisorEscena360({ initialModuleId = null, dynamicScenes = null, dynIndex = 0, setDynIndex = null, sceneIndex = 0, setSceneIndex = null, moduleIndex = 0, setModuleIndex = null, className = "", modo = null, esLider = false, onModuleNavigate = null }) {
  // En modo grupo, solo el líder puede navegar
  const puedeNavegar = modo !== "grupo" || esLider;
  const { t } = useLanguage();
  // ── Modo dinámico (CMS) vs estático (HISTORICAL_DATA) ──
  const isDynamic = Array.isArray(dynamicScenes) && dynamicScenes.length > 0;

  // ── Índice multi-escena dinámica (controlado por el padre) ──
  const currentDynScene = isDynamic ? dynamicScenes[dynIndex] : null;

  // moduleIndex viene del padre (EventScene) — NO es estado local

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0); // Incrementar para forzar re-mount del Canvas
  
  const containerRef = useRef(null);
  const canvasWrapperRef = useRef(null);

  // Limpieza al desmontar: detener audio si el usuario sale del visor
  useEffect(() => {
    return () => stopAudio();
  }, []);

  // Variables Derivadas
  const currentModule = HISTORICAL_DATA[moduleIndex];
  const currentScene = currentModule?.escenas[sceneIndex];

  // FIX ANTI-DISTORSIÓN: Al salir de fullscreen, forzar re-mount completo del Canvas
  useEffect(() => {
    const onFullscreenChange = () => {
      const isFS = !!document.fullscreenElement;
      setIsFullscreen(isFS);

      // Al SALIR de fullscreen: incrementar key para destruir y recrear el Canvas
      // Esto fuerza a R3F a re-leer las dimensiones correctas del contenedor
      if (!isFS) {
        setCanvasKey(k => k + 1);
      }
    };

    document.addEventListener("fullscreenchange", onFullscreenChange);
    document.addEventListener("webkitfullscreenchange", onFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", onFullscreenChange);
    };
  }, []);


  // (dynIndex ahora es controlado directamente por el padre — no se necesita callback de sincronización)

  const manejarCambioEscena = (modIdx, scnIdx) => {
    setModuleIndex(modIdx);
    setSceneIndex?.(scnIdx);
    stopAudio();
  };

  // Macro-Navegación (Módulos)
  const handlePrevModule = () => {
    if (!puedeNavegar) return;
    if (moduleIndex > 0) {
      const newIdx = moduleIndex - 1;
      manejarCambioEscena(newIdx, 0);
      if (onModuleNavigate) onModuleNavigate(newIdx);
    }
  };
  const handleNextModule = () => {
    if (!puedeNavegar) return;
    if (moduleIndex < HISTORICAL_DATA.length - 1) {
      const newIdx = moduleIndex + 1;
      manejarCambioEscena(newIdx, 0);
      if (onModuleNavigate) onModuleNavigate(newIdx);
    }
  };

  // Micro-Navegación por Hotspot (Escenas dentro del módulo)
  const goToScene = (targetSceneId) => {
    const targetIdx = currentModule.escenas.findIndex(s => s.id === targetSceneId);
    if (targetIdx !== -1) {
      manejarCambioEscena(moduleIndex, targetIdx);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement && canvasWrapperRef.current) {
      canvasWrapperRef.current.requestFullscreen().catch(err => console.error(err));
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  };

  // Guard: para modo estático necesitamos currentModule/currentScene,
  // para modo dinámico solo dynamicScenes
  if (!isDynamic && (!currentModule || !currentScene)) return null;

  // ── Determinar la imagen y título de la escena a renderizar ──
  const renderImageUrl = isDynamic
    ? currentDynScene?.imagen_url
    : currentScene?.imagePath;
  const renderSceneTitle = isDynamic
    ? currentDynScene?.nombre_escena || t('visor.scene_n').replace('{n}', dynIndex + 1)
    : currentScene?.tituloEscena;

  // ── Navegación Street View (dinámicas multi-escena) ──
  const handleDynPrev = () => { if (puedeNavegar) setDynIndex?.(i => Math.max(0, i - 1)); };
  const handleDynNext = () => { if (puedeNavegar) setDynIndex?.(i => Math.min(dynamicScenes.length - 1, i + 1)); };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full bg-black flex flex-col ${className}`}
    >
      {/* MACRO-NAVEGACIÓN (Solo para modo estático con HISTORICAL_DATA) */}
      {!isDynamic && (
        <div className="w-full flex items-center justify-between px-6 py-4 bg-zinc-950 border-b border-amber-500/20 z-40 relative shadow-md">
          <button
            onClick={handlePrevModule}
            disabled={moduleIndex === 0 || !puedeNavegar}
            className="px-4 py-2 bg-zinc-900 border border-amber-500/30 text-amber-50 rounded-lg text-xs font-bold tracking-widest disabled:opacity-30 disabled:cursor-not-allowed hover:bg-amber-500/20 hover:border-amber-500 transition-colors"
          >
            {t('visor.prev_moment')}
          </button>

          <div className="text-center">
            <h2 className="text-amber-400 font-bold text-sm tracking-widest uppercase">{currentModule?.tituloModulo}</h2>
          </div>

          <button
            onClick={handleNextModule}
            disabled={moduleIndex === HISTORICAL_DATA.length - 1 || !puedeNavegar}
            className="px-4 py-2 bg-zinc-900 border border-amber-500/30 text-amber-50 rounded-lg text-xs font-bold tracking-widest disabled:opacity-30 disabled:cursor-not-allowed hover:bg-amber-500/20 hover:border-amber-500 transition-colors"
          >
            {t('visor.next_moment')}
          </button>
        </div>
      )}

      <div ref={canvasWrapperRef} className="relative flex-1 w-full overflow-hidden bg-black" style={{ minHeight: 0 }}>
        {/* Overlay de Contexto: Título de Escena */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
          <div className="bg-black/60 backdrop-blur-md px-6 py-2 rounded-full border border-amber-500/40 shadow-lg text-center">
            <span className="text-amber-50 text-sm font-semibold tracking-widest uppercase">
              {renderSceneTitle}
            </span>
          </div>
        </div>

        {/* Botón de Pantalla Completa */}
        <button
          onClick={toggleFullscreen}
          className="absolute bottom-6 right-6 z-30 p-3 bg-zinc-900/70 hover:bg-zinc-800 text-amber-50 rounded-full transition-all duration-300 backdrop-blur-md shadow-lg opacity-80 hover:opacity-100 hover:scale-110 border border-amber-500/20"
          title={isFullscreen ? t('visor.exit_fullscreen') : t('visor.enter_fullscreen')}
          aria-label={isFullscreen ? t('visor.exit_fullscreen_aria') : t('visor.enter_fullscreen_aria')}
        >
          {isFullscreen ? (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 16H5v-4m10 4h4v-4M9 8H5v4m10-4h4v4" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8V5a2 2 0 012-2h3m10 0h3a2 2 0 012 2v3M3 16v3a2 2 0 002 2h3m10 0h3a2 2 0 002-2v-3" />
            </svg>
          )}
        </button>

        {/* LÓGICA CONDICIONAL DE RENDERIZADO */}
        {!renderImageUrl ? (
          /* Pantalla negra: sin Canvas, sin hotspots, solo narración */
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/90">
            <div className="text-amber-400 font-bold text-lg bg-black/80 px-8 py-4 rounded-xl backdrop-blur-md whitespace-nowrap shadow-xl border border-amber-500/30">
              {t('visor.loading_zero')}
            </div>
          </div>
        ) : (
          /* Canvas 3D con esfera panorámica y hotspots integrados */
          <Canvas key={canvasKey} camera={{ position: [0, 0, 0.01], fov: 75 }} gl={{ antialias: true }} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
            <OrbitControls 
              target={[0, 0, 0]} 
              enableZoom={false} 
              enablePan={false} 
              enableDamping={true} 
              dampingFactor={0.05} 
              rotateSpeed={-0.3}
              minPolarAngle={Math.PI / 3.5} 
              maxPolarAngle={Math.PI / 1.4} 
              minAzimuthAngle={-Math.PI / 1.5} 
              maxAzimuthAngle={Math.PI / 1.5}  
            />
            
            <Suspense fallback={<Loader previewUrl={renderImageUrl} />}>
              {/* key dinámico destruye y recrea la esfera con la textura nueva */}
              <TexturedSphere url={renderImageUrl} idKey={renderImageUrl} />
            </Suspense>

            {/* HOTSPOTS DE NAVEGACIÓN INTRA-MÓDULO (solo modo estático, solo si puede navegar) */}
            {!isDynamic && puedeNavegar && currentScene?.hotspots?.map((spot) => (
              <NavigationHotspot
                key={spot.targetSceneId}
                position={spot.position}
                label={spot.label}
                onNavigate={() => goToScene(spot.targetSceneId)}
              />
            ))}
            {/* HOTSPOTS 3D DINÁMICOS: Navegación Street View dentro del Canvas */}
            {isDynamic && dynamicScenes.length > 1 && puedeNavegar && (
              <>
                {/* Hotspot ANTERIOR — Posición fija a la izquierda del FOV */}
                {dynIndex > 0 && (
                  <DynamicNavHotspot
                    position={[5, -1, -5]}
                    label={t('visor.prev_scene')}
                    direction="prev"
                    onNavigate={handleDynPrev}
                  />
                )}
                {/* Hotspot SIGUIENTE — Posición fija a la derecha del FOV */}
                {dynIndex < dynamicScenes.length - 1 && (
                  <DynamicNavHotspot
                    position={[-5, -1, -5]}
                    label={t('visor.next_scene')}
                    direction="next"
                    onNavigate={handleDynNext}
                  />
                )}
              </>
            )}
          </Canvas>
        )}
      </div>
    </div>
  );
}
