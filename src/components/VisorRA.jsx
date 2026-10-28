import React from 'react';
import '@google/model-viewer';

export default function VisorRA({ 
  src, 
  alt, 
  arScale = "auto", 
  autoRotate = true, 
  className = "",
  ...props 
}) {
  return (
    <div className={`w-full h-full min-h-[400px] flex items-center justify-center bg-zinc-900 rounded-xl overflow-hidden relative shadow-lg ${className}`} {...props}>
      {/* 
        Atributos de model-viewer requeridos:
        ar: Habilita el botón de Realidad Aumentada en dispositivos que la soporten.
        camera-controls: Permite orbitar/hacer zoom con mouse/táctil.
        auto-rotate: Gira el modelo automáticamente.
        shadow-intensity: Brinda realismo proyectando sombra bajo el modelo.
        ar-modes: Define los motores de AR soportados (webxr para Android, quick-look para iOS).
      */}
      <model-viewer
        src={src || "/models/placeholder.glb"}
        alt={alt || "Modelo 3D histórico interactivo"}
        ar
        ar-modes="webxr scene-viewer quick-look"
        camera-controls
        auto-rotate={autoRotate ? "true" : undefined}
        shadow-intensity="1"
        ar-scale={arScale}
        style={{ width: '100%', height: '100%' }}
      >
        {/* Placeholder mientras carga el modelo */}
        <div slot="poster" className="absolute inset-0 flex items-center justify-center bg-zinc-800 text-zinc-300">
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Cargando modelo inmersivo...
          </span>
        </div>
        
        {/* Botón personalizado de habilitar AR */}
        <button 
          slot="ar-button" 
          className="absolute bottom-4 right-4 bg-white/90 text-zinc-900 px-4 py-2 rounded-full font-bold shadow-md hover:bg-white transition-colors"
        >
          👁️ Ver en tu espacio
        </button>
      </model-viewer>
    </div>
  );
}
