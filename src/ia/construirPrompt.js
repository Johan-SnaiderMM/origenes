  import { PROMPT_BASE } from "./promptBase";

export function construirPrompt(contexto) {
  const {
    momentoActual,
    momentosAnteriores = [],
    modo = "narrativo",
    rolUsuario = "visitante",
  } = contexto;

  return `
${PROMPT_BASE}

Contexto del recorrido:
Momento actual: ${momentoActual?.titulo || "No definido"}

Texto base:
"${momentoActual?.textoBase || ""}"

Momentos anteriores: ${momentosAnteriores.join(", ") || "Ninguno"}

Modo: ${modo}
Rol del usuario: ${rolUsuario}

Instrucción:
Reformula el texto base como una narración histórica humana,
clara y fluida, sin añadir información falsa.
`;
}
