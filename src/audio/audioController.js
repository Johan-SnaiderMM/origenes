// ============================================================
// 🔊 audioController.js — Controlador de Audio Global (Singleton)
//
// Garantiza que SOLO UN objeto Audio esté activo en toda la app.
// Importado por VisorEscena360 y NarratorIA para eliminar el
// "audio ghosting" causado por audioRefs independientes.
//
// AUTOPLAY FIX: Incluye desbloqueo de AudioContext para cumplir
// con la política de autoplay de navegadores modernos.
// ============================================================

let currentAudio = null;
let audioUnlocked = false;

// ── AudioContext compartido para desbloqueo ──
let sharedCtx = null;

/**
 * Desbloquea la reproducción de audio en el navegador.
 * DEBE llamarse desde un handler de evento de usuario (click, tap, keydown).
 * Una vez desbloqueado, queda activo para toda la sesión del tab.
 *
 * Es seguro llamarla múltiples veces (idempotente).
 */
export function unlockAudio() {
  if (audioUnlocked) return;

  try {
    // Crear/resumir AudioContext (desbloquea WebAudio API)
    if (!sharedCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) sharedCtx = new AudioCtx();
    }

    if (sharedCtx) {
      const resume = sharedCtx.state === "suspended"
        ? sharedCtx.resume()
        : Promise.resolve();

      resume.then(() => {
        // Buffer silencioso de 1 muestra — sin WAV file, sin warnings de Firefox
        const buffer = sharedCtx.createBuffer(1, 1, 22050);
        const source = sharedCtx.createBufferSource();
        source.buffer = buffer;
        source.connect(sharedCtx.destination);
        source.start(0);
        audioUnlocked = true;
        console.info("[🔓 AudioController] Audio desbloqueado exitosamente.");
      }).catch(() => {});
    } else {
      // Entorno sin soporte WebAudio (ej. SSR, bots)
      audioUnlocked = true;
    }
  } catch {
    // Ignorar errores de entornos sin soporte de audio
  }
}


/**
 * Listener global: desbloquea audio con la primera interacción del usuario.
 * Se registra una sola vez y se auto-elimina después del primer desbloqueo.
 */
function setupGlobalUnlock() {
  const handler = () => {
    unlockAudio();
    if (audioUnlocked) {
      document.removeEventListener("click", handler, true);
      document.removeEventListener("touchstart", handler, true);
      document.removeEventListener("keydown", handler, true);
    }
  };
  document.addEventListener("click", handler, true);
  document.addEventListener("touchstart", handler, true);
  document.addEventListener("keydown", handler, true);
}

// Auto-registrar al importar el módulo
setupGlobalUnlock();

/**
 * Detiene y limpia el audio activo (si existe).
 * Seguro de llamar en cualquier momento.
 */
export function stopAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio.src = "";
    currentAudio = null;
  }
}

/**
 * Reproduce un audio desde base64. Detiene cualquier audio previo primero.
 * @param {string} audioBase64 - Datos de audio en base64
 * @param {string} audioMime   - MIME type (ej. "audio/mp3")
 * @param {Object} callbacks   - { onEnded, onError } opcionales
 */
export function playAudio(audioBase64, audioMime, { onEnded, onError } = {}) {
  // REGLA DE ORO: matar cualquier audio previo
  stopAudio();

  if (!audioBase64 || typeof audioBase64 !== 'string' || !audioMime) {
    console.warn("[⚠️ AudioController] Sin datos de audio válidos (base64 vacío o MIME faltante).");
    if (onEnded) setTimeout(onEnded, 500);
    return;
  }

  try {
    const audioSrc = `data:${audioMime};base64,${audioBase64}`;

    // Guardia: detectar URIs corruptas antes de instanciar Audio
    if (audioSrc.includes('undefined') || audioSrc.includes('null') || audioBase64.length < 100) {
      console.warn("[⚠️ AudioController] URI de audio corrupta, abortando reproducción.");
      if (onEnded) setTimeout(onEnded, 500);
      return;
    }

    const audio = new Audio(audioSrc);
    currentAudio = audio;

    audio.onended = () => {
      currentAudio = null;
      if (onEnded) onEnded();
    };

    audio.onerror = () => {
      console.warn("[⚠️ AudioController] Error en reproducción de audio.");
      currentAudio = null;
      if (onError) onError();
      else if (onEnded) onEnded();
    };

    // Intentar reproducir — si falla por autoplay, reintentar tras desbloqueo
    const playPromise = audio.play();
    if (playPromise && playPromise.catch) {
      playPromise.catch(err => {
        if (err.name === 'NotAllowedError') {
          console.warn("[⚠️ AudioController] Bloqueado por autoplay. Esperando interacción del usuario...");
          // Guardar referencia para reintentar cuando el usuario interactúe
          const retryOnInteraction = () => {
            if (currentAudio === audio) {
              audio.play().catch(() => {
                console.warn("[⚠️ AudioController] Reintento de audio fallido.");
                currentAudio = null;
                if (onError) onError();
                else if (onEnded) onEnded();
              });
            }
            document.removeEventListener("click", retryOnInteraction, true);
            document.removeEventListener("touchstart", retryOnInteraction, true);
          };
          document.addEventListener("click", retryOnInteraction, true);
          document.addEventListener("touchstart", retryOnInteraction, true);
          // Auto-limpiar después de 30s si no hay interacción
          setTimeout(() => {
            document.removeEventListener("click", retryOnInteraction, true);
            document.removeEventListener("touchstart", retryOnInteraction, true);
            if (currentAudio === audio) {
              currentAudio = null;
              if (onEnded) onEnded();
            }
          }, 30000);
        } else {
          console.error("[⚠️ AudioController] Error reproduciendo:", err.message);
          currentAudio = null;
          if (onError) onError();
          else if (onEnded) onEnded();
        }
      });
    }
  } catch (err) {
    console.warn("[⚠️ AudioController] Fallo al instanciar:", err.message);
    currentAudio = null;
    if (onError) onError();
    else if (onEnded) onEnded();
  }
}
