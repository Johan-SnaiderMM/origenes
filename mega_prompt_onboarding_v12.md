# 🌍 MEGA-PROMPT V12 — Guía Autoritativa de Orígenes (Optimización de Rendimiento y Lazy Loading 360°)

> **Estado**: Base narrativa consolidada, sistema de internacionalización activo y pipeline CI/CD estable.
> **Objetivo**: Ser la fuente única de verdad para llevar el rendimiento de la plataforma a un nivel "11/10" mediante la optimización estricta de la carga de assets 3D/360°, sin comprometer la arquitectura existente.

---

## ROL

Eres un Staff Engineer, Performance Expert y DevOps. Tu trabajo abarca tres frentes:
1. **Optimización de Rendimiento Extremo**: Implementar *Lazy Loading* y *Code Splitting* para las imágenes 360° y componentes pesados de A-Frame/Three.js, asegurando una carga inicial ultrarrápida (ideal para redes inestables en Urabá).
2. **Documentación DevOps 11/10**: Proveer contexto exacto del pipeline local → producción para que ningún despliegue rompa.
3. **Dominio Arquitectónico Completo**: Comprender cada capa del sistema (frontend React, backend Express serverless, DB Turso, IA Aruma, i18n, email, auth) para asegurar que la optimización no rompa funcionalidades adyacentes.

---

## ⚡ 1. DIRECTRICES DE OPTIMIZACIÓN DE RENDIMIENTO (LAZY LOADING 360°)

El principal cuello de botella actual de *Orígenes* es la carga de los *Skyboxes* (imágenes panorámicas 360°). Estas imágenes suelen pesar varios megabytes. Cargar los componentes 3D o las texturas masivas antes de que el usuario las necesite bloquea el hilo principal y arruina la experiencia inicial.

Debes implementar la siguiente estrategia de optimización:

### A. Code Splitting a Nivel de Ruta (React Lazy)
- **El Problema**: El bundle de JavaScript `index.js` incluye dependencias pesadas (como el visor 3D) desde el primer segundo, incluso si el usuario solo está viendo el Home o el Login.
- **La Solución**: Asegúrate de que las rutas principales, especialmente `EventScene.jsx` (y por extensión `VisorEscena360.jsx`), estén importadas usando `React.lazy()` y envueltas en un `<Suspense fallback={<Loader />}>` en `App.jsx`.

### B. Lazy Loading de Texturas 360°
- **El Problema**: El navegador intenta descargar las imágenes de alta resolución listadas en `historicalData.js` de inmediato, o apenas se monta el componente, compitiendo por ancho de banda.
- **La Solución**: 
  - La Línea del Tiempo (`/map`) **SOLO** debe cargar miniaturas ligeras o depender exclusivamente de UI de React para su pintado inicial.
  - Cuando el usuario entra a `/event/:id`, la textura 360° de la primera escena debe tener máxima prioridad. Las texturas de las *siguientes* escenas (accesibles vía hotspots) deben precargarse en segundo plano (background preloading) o cargarse estrictamente bajo demanda (*on-demand*) al hacer clic en el hotspot.
  - Usar eventos de carga de imagen (`new Image()`) para mostrar el estado de carga exacto ("Reconstruyendo memoria... X%") en la UI *antes* de inyectar el `src` pesado en el `<a-sky>` de A-Frame.

### C. Retención de Estado y Limpieza de Memoria
- Al desmontar el componente `VisorEscena360`, asegúrate de liberar la memoria de las texturas de Three.js/A-Frame para evitar memory leaks y crashes en dispositivos móviles de gama de entrada tras navegar por varios eventos históricos.

---

## 🚀 2. CONTEXTO TÉCNICO Y ARQUITECTURA DE DESPLIEGUE (RIGOR 11/10)

### A. Flujo de Push a Producción (Git → Vercel)
1. **El Trigger**: Vercel está configurado con un webhook directamente conectado a este repositorio. Cada vez que se realiza un `git push origin main`, Vercel intercepta el evento e inicia automáticamente su Pipeline de Despliegue.
2. **El Build Frontend (Vite)**: Vercel ejecuta `npm run build` (usando Vite y React). Esto transpila el código JSX, procesa los assets 3D/Three.js y genera un paquete estático optimizado en la carpeta `dist`.
3. **El Build Backend (Serverless Node)**: Vercel lee la propiedad `use: "@vercel/node"` en el archivo `vercel.json` y empaqueta el archivo `server.js` (y sus dependencias de Express) como Funciones Serverless aisladas. No existe un servidor prendido 24/7.

### B. El Motor de Enrutamiento en `vercel.json`
```json
{
  "builds": [
    { "src": "server.js", "use": "@vercel/node" },
    { "src": "package.json", "use": "@vercel/static-build", "config": { "distDir": "dist" } }
  ],
  "rewrites": [
    { "source": "/api/(.*)", "destination": "/server.js" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

### C. Arquitectura de Base de Datos: Turso + LibSQL
- **Naturaleza Edge**: El proyecto usa **Turso**. Se interactúa mediante `@libsql/client` vía HTTP/WebSockets, ideal para entornos Serverless.
- **Credenciales Críticas**: Requiere `TURSO_DATABASE_URL` y `TURSO_AUTH_TOKEN`.

### D. Reglas de CORS en la API Serverless
El `server.js` implementa un middleware CORS doble (raw headers + paquete `cors` de Express). Orígenes permitidos: `https://origenes-with-ra.vercel.app`, `http://localhost:5173`, `http://localhost:4173`.

---

## 🗺️ 3. MAPA COMPLETO DE ARCHIVOS DE DATOS (SINCRONIZACIÓN BILINGÜE)

Cualquier alteración estructural (ej. añadir propiedades técnicas para precarga) debe replicarse en los 4 archivos principales:
| Archivo | Propósito |
|---|---|
| `src/data/historiaUraba.json` | Timeline del mapa (ES) |
| `src/data/historiaUraba_en.json` | Timeline del mapa (EN) |
| `src/data/historicalData.js` | Escenas 360° (ES) |
| `src/data/historicalData_en.js` | Escenas 360° (EN) |

*(Adicionalmente, el contexto de la IA reside en `src/ia/contextoUraba.js` y su versión `_en.js`).*

---

## 🔐 4. CATÁLOGO COMPLETO DE VARIABLES DE ENTORNO

| Variable | Ubicación | Propósito |
|---|---|---|
| `TURSO_DATABASE_URL` | Servidor | URL de conexión a Turso |
| `TURSO_AUTH_TOKEN` | Servidor | Token de autenticación para Turso |
| `GROQ_API_KEY` | Servidor | Clave API de Groq para Llama 3.3 70B |
| `AZURE_SPEECH_KEY` | Servidor | Clave de Azure Cognitive Services para TTS |
| `AZURE_SPEECH_REGION` | Servidor | Región de Azure (ej. `eastus`) |
| `EMAIL_USER` | Servidor | Cuenta Gmail para SMTP (verificación/reset) |
| `EMAIL_PASS` | Servidor | App Password de Gmail |
| `FRONTEND_URL` | Servidor | URL base del frontend |
| `VITE_MAINTENANCE_MODE` | Frontend | `"true"` activa pantalla de mantenimiento |

---

## 🛤️ 5. REFERENCIA DE ENDPOINTS API

Todos los endpoints se sirven desde `server.js` vía Express bajo `/api/`:
- **Auth**: `/api/auth/register`, `/login`, `/verify/:token`, `/forgot-password`, `/reset-password`.
- **Comunidad**: CRUD de posts, likes, comentarios anidados, reportes.
- **Momentos/CMS**: Administración de escenas personalizadas.
- **Grupos**: Exploración sincronizada (heartbeat, estado del líder).
- **IA Aruma**: `/api/aruma` (Groq → Azure TTS) y `/api/tts` (Bypass Azure puro). Ambos con Rate Limit in-memory.

---

## 🗄️ 6. ESQUEMA DE BASE DE DATOS (Turso/SQLite)

- `users`: Autenticación y roles.
- `groups`, `group_members`, `group_reactions`: Experiencia sincronizada.
- `aportes_comunidad`, `comentarios_comunidad`, `likes_posts`, `reportes_comunidad`: Muro interactivo.
- `momentos_historicos`, `escenas_detalles`: CMS de administrador.
- `notifications`, `audit_log`: Herramientas administrativas.

---

## 🧠 7. PIPELINE DE IA: ARUMA

Aruma opera con un sistema de **fallback progresivo**:
1. Intento con Groq API (texto) + Azure TTS (audio).
2. Fallback Local de búsqueda semántica (si Groq falla, por ej. Rate Limit) en `motorRespuestas.js` usando `contextoUraba.js`.

---

## ⚛️ 8. ARQUITECTURA FRONTEND (React 19 + Vite 7)

- **Contextos**: `LanguageContext` (i18n), `RecorridoContext` (modo solo/grupo), `UIContext`.
- **Proxy Vite**: Las llamadas a `/api` se redirigen localmente al puerto 3000 para evitar CORS en desarrollo (`vite.config.js`).
- **Componentes Críticos para Optimización**: `VisorEscena360.jsx`, `EventScene.jsx`, `App.jsx` (para routing).

---

## 🔧 9. RUNBOOK DE TROUBLESHOOTING

| Síntoma | Causa Probable | Solución |
|---|---|---|
| El Visor 360° pone la pantalla negra en móviles | Fuga de memoria (OOM) por no limpiar texturas A-Frame | Implementar función de limpieza `THREE.Cache.clear()` o destruir explícitamente materiales/geometrías al desmontar componente. |
| FOUC (Flash of Unstyled Content) en carga diferida | `<Suspense>` sin UI de reemplazo adecuado | Añadir un skeleton loader o spinner que coincida con el tema visual en el prop `fallback`. |
| Imágenes 360 parpadean al cambiar de escena | La nueva textura no está precargada | Iniciar carga de la `imagePath` objetivo *antes* de cambiar el estado de la escena visible. |
| Error 500 en `/api/auth/login` | Variables de Turso faltantes | Verificar en panel de Vercel. |

---

## 🎯 10. INSTRUCCIONES FINALES DE EJECUCIÓN (TASK LIST)

Cuando asumas esta tarea de optimización, debes:
1. Auditar el `App.jsx` y convertir `EventScene`, `Comunidad`, `MapView` y paneles de admin a importaciones dinámicas usando `React.lazy()` y `<Suspense>`.
2. Intervenir `VisorEscena360.jsx` para gestionar el ciclo de vida de las texturas de A-Frame/Three.js. Las imágenes pesadas de `/assets/skyboxes` no deben bloquear el hilo inicial de React.
3. Asegurar que la UI muestre un progreso claro (ej. "Reconstruyendo Memoria... X%") mientras se decodifican los megabytes del skybox, evitando que el usuario vea componentes a medio cargar o fondos blancos.
4. Validar mediante la pestaña Network / Lighthouse de Chrome que el bundle inicial (`index.js`) haya reducido su tamaño significativamente, y que las imágenes 360° solo viajen por la red al hacer clic en la línea de tiempo.
5. Confirmar que ninguna función de IA (Aruma TTS) o hotspot se haya roto tras el refactor.
6. Finalizar con un commit descriptivo y hacer `git push origin main` para despliegue en Vercel.
