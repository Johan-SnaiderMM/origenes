# Orígenes 🛤️
> *"La tecnología no solo nos impulsa hacia el futuro, es el puente que preserva nuestra memoria histórica."*

🌐 **Prueba la web en vivo:** https://www.aruma-origenes.com/login

**Orígenes** es una plataforma inmersiva y de vanguardia concebida para preservar, digitalizar y revivir la memoria histórica de la región de Urabá. En un contexto donde la historia generacional se encuentra vulnerable al paso del tiempo y a la pérdida de registros orales, este proyecto irrumpe como un guardián digital del patrimonio y la identidad cultural.

Al unificar la historia con experiencias interactivas avanzadas, **Orígenes** soluciona la desconexión generacional con el pasado. La tecnología actúa como el puente necesario que permite a las nuevas generaciones caminar por la historia de su territorio, logrando que los sucesos de Urabá se mantengan vivos, inmersivos y profundamente accesibles en el entorno digital de hoy y del futuro.

---

## ✨ Características Clave (Features)

*   **📱 Realidad Aumentada y Experiencia Inmersiva (Web AR & 360°):**
    *   **VisorEscena360:** Visor interactivo de alta calidad para entornos equirectangulares de 360 grados.
    *   **Cargas Premium:** Experiencia premium de carga de escenas con *preview* borroso de fondo, anillo de progreso SVG dinámico y transiciones de opacidad sumamente fluidas.
    *   **Modelos 3D:** Integración con `@google/model-viewer` y Three.js para interactuar con objetos tridimensionales históricos directamente desde el navegador.
*   **🧠 Inteligencia Artificial Narrativa ("Aruma"):**
    *   La avatar historiadora cobra vida mediante **Llama 3.3 70B** (a través de la API de Groq) ofreciendo respuestas cálidas, humanas y con profundo conocimiento de Urabá.
    *   **Mini-RAG (Contexto Dinámico):** Inyección automática en tiempo real de los datos del momento histórico visualizado en el *System Prompt* del servidor, previniendo alucinaciones.
    *   **Síntesis de Voz Neuronal (Azure TTS):** Integración con *Azure Cognitive Services* (`es-CO-SalomeNeural` y `en-US-JennyNeural`) para generar voz de calidad humana en tiempo real.
    *   **Optimización Móvil:** Reducción de un **75%** en el peso de los audios mediante configuración a 32kbps y MP3 de alta fidelidad. Cuenta con degradación elegante (*graceful degradation*) si el servicio de voz está inaccesible.
    *   **Rate-Limiting:** Protección in-memory contra abuso (límite de 3 peticiones por minuto por IP).
*   **👥 Muro Comunitario e Interactividad:**
    *   Espacio interactivo para compartir relatos, memorias e imágenes de referencia (almacenadas de forma segura en **Cloudinary**).
    *   Estructura modular de comentarios anidados (hasta 2 niveles), likes independientes en publicaciones/comentarios, edición y borrado seguro.
    *   Sistema de reportes interactivo para moderación de contenido inapropiado.
*   **🔒 Seguridad y Administración CMS:**
    *   Rutas del panel de control y creación de momentos protegidas robustamente mediante tokens **JWT**.
    *   Protección contra tokens ausentes o expirados con redirecciones automáticas fluidas a la vista de login.
    *   Limpieza total del estado del cliente en acciones de cierre de sesión (*logout*).
    *   Registro de auditoría interactivo (*audit_log*) para acciones críticas de administración.

---

## 🏗️ Stack Tecnológico (Tech Stack)

### Frontend (Modern SPA)
*   **Core:** React 19 + Vite 7 (configurado con ESM nativo).
*   **Estilos:** Tailwind CSS v4 (con `@tailwindcss/vite` para compilación optimizada en tiempo de diseño).
*   **Inmersión:** `@react-three/fiber`, `@react-three/drei`, Three.js, y `@google/model-viewer`.
*   **Animaciones:** Framer Motion (para transiciones y micro-interacciones interactivas).
*   **Integraciones:** Axios, Lucide React (iconografía premium), EmailJS (contacto y sugerencias).

### Backend (Full-Stack & Serverless)
*   **Runtime:** Node.js (Express) preparado para despliegue local o como **Serverless Functions en Vercel**.
*   **Base de Datos:** **Turso Cloud** (base de datos relacional serverless basada en LibSQL/SQLite) alojada sobre infraestructura de AWS.
*   **IA & NLP:** Groq API (Llama 3.3 70B Versatile).
*   **Servicios Cloud & Hosting:**
    *   **Vercel:** Hosting y funciones serverless del backend (`/api/*`).
    *   **Microsoft Azure Cognitive Services:** Síntesis de voz neuronal de baja latencia.
    *   **Cloudinary:** Almacenamiento y procesamiento optimizado de imágenes comunitarias.
    *   **Nodemailer:** Envío automatizado de correos de verificación y tokens de recuperación.

---

## 📂 Estructura del Proyecto

```text
origenes/
├── api/                        # Funciones Serverless para Vercel Backend
│   ├── aruma.js                # Lógica del avatar de IA (Groq + Azure TTS)
│   ├── authRoutes.js           # Rutas de autenticación (registro, login, verificación)
│   ├── comunidadRoutes.js      # API de aportes, comentarios y likes de la comunidad
│   ├── groupRoutes.js          # API para exploración grupal síncrona
│   ├── momentosRoutes.js       # CMS: Administración de momentos y escenas
│   └── tts.js                  # Endpoint directo de TTS Azure (bypass Groq)
├── public/                     # Recursos estáticos
│   ├── models/                 # Modelos tridimensionales GLTF/GLB
│   └── skyboxes/               # Imágenes equirectangulares 360°
├── src/                        # Código fuente del Frontend React
│   ├── assets/                 # Recursos visuales y multimedia
│   ├── components/             # Componentes modulares y reutilizables
│   ├── context/                # Contextos de React para estado global
│   ├── pages/                  # Vistas principales de la aplicación (Landing, Comunidad, CMS, etc.)
│   ├── styles/                 # Hojas de estilo específicas y generales
│   └── utils/                  # Herramientas auxiliares y llamadas a la API
├── utils/                      # Módulos comunes del servidor backend
│   └── authMiddleware.js       # Middleware de seguridad y verificación JWT
├── server.js                   # Servidor Express local e inicializador de la base de datos Turso
├── package.json                # Dependencias y scripts del proyecto
├── vite.config.js              # Configuración del empaquetador Vite
└── README.md                   # Documentación principal del proyecto (Estás aquí)
```

---

## 🛠️ Configuración Local y Despliegue

### Requisitos Previos
*   Node.js (versión 18 o superior).
*   Una instancia activa en **Turso DB** u otra base de datos compatible con LibSQL.

### 1. Variables de Entorno
Crea un archivo `.env` en la raíz del proyecto basándote en la siguiente estructura:

```env
# Server Keys (No se exponen al frontend)
GROQ_API_KEY=tu_groq_api_key
AZURE_SPEECH_KEY=tu_azure_speech_key
AZURE_SPEECH_REGION=tu_azure_speech_region
EMAIL_USER=tu_correo_de_salida@domain.com
EMAIL_PASS=tu_app_password_correo
JWT_SECRET=tu_jwt_secret_para_tokens

# Database
TURSO_DATABASE_URL=libsql://tu-db.turso.io
TURSO_AUTH_TOKEN=tu_auth_token_turso

# Frontend Config (Con prefijo VITE_)
VITE_EMAILJS_PUBLIC_KEY=tu_emailjs_public_key
VITE_EMAILJS_SERVICE_ID=tu_emailjs_service_id
VITE_EMAILJS_TEMPLATE_ID=tu_emailjs_template_id
VITE_CLOUDINARY_CLOUD_NAME=tu_cloudinary_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=tu_cloudinary_upload_preset
VITE_SOCKET_URL=http://localhost:3000
```

Hay un [`.env.example`](.env.example) con todas las variables. **Administradores:** las listas `ADMIN_EMAILS` de `api/comunidadRoutes.js` y de las páginas del panel traen correos de ejemplo (`admin1@example.com`, ...). Cámbialos por los tuyos para entrar al panel.

### 2. Instalación de Dependencias
```bash
npm install
```

### 3. Ejecución en Entorno de Desarrollo
Para arrancar el servidor Express local y el compilador en desarrollo de Vite de manera simultánea:
```bash
# Terminal 1: Iniciar el backend
node server.js

# Terminal 2: Iniciar el frontend
npm run dev
```

### 4. Construcción de Producción
```bash
npm run build
```

---

## 🛣️ Estado de Desarrollo (Roadmap de Logros)

El proyecto ha cumplido con éxito sus principales metas de ingeniería y experiencia de usuario:

- [x] **Fase 1: Diseño Arquitectónico y Bases Tecnológicas**
  - Lineamientos de la memoria histórica de Urabá y definición de la arquitectura serverless.
- [x] **Fase 2: Interfaz de Usuario y Experiencia Base**
  - Maquetación estética avanzada y desarrollo de Landing interactivo.
- [x] **Fase 3: Módulo 3D y Realidad Aumentada Inmersiva**
  - Implementación del VisorEscena360 y visualizadores AR totalmente responsivos.
- [x] **Fase 4: Inteligencia Artificial Conversacional ("Aruma")**
  - Despliegue de Llama 3.3 con Mini-RAG y síntesis de voz neuronal de baja latencia con Azure.
- [x] **Fase 5: Persistencia Serverless con Turso DB**
  - Creación del esquema relacional interactivo de auditorías, moderación, roles de usuario, reportes y comunidad.
- [x] **Fase 6: Rendimiento, Seguridad y Lanzamiento en Producción**
  - Mecanismos de seguridad JWT, protección contra accesos indebidos, rate-limiting, y reducción drástica de tiempos de carga multimedia.
