let memoria = {
  preguntas: [], // Historial de las últimas interacciones
  sujetoPrincipal: null, // De qué estamos hablando actualmente (para resolver "él", "eso", "ellos")
  ultimaSugerencia: null, // La última pregunta que Aruma sugirió proactivamente
};

export function guardarInteraccion(pregunta, respuesta) {
  // Mantenemos solo las últimas 5 interacciones para no saturar
  if (memoria.preguntas.length >= 5) {
    memoria.preguntas.shift();
  }

  memoria.preguntas.push({ pregunta, respuesta });

  // Inferir y actualizar el sujeto principal basado en la respuesta dada
  const respuestaLower = respuesta.toLowerCase();

  if (respuestaLower.includes("banano") || respuestaLower.includes("platano") || respuestaLower.includes("fruta")) memoria.sujetoPrincipal = "el banano";
  else if (respuestaLower.includes("kuna") || respuestaLower.includes("embera") || respuestaLower.includes("indigena") || respuestaLower.includes("zenu")) memoria.sujetoPrincipal = "los pueblos indígenas";
  else if (respuestaLower.includes("turbo") || respuestaLower.includes("apartado") || respuestaLower.includes("necocli") || respuestaLower.includes("mutata") || respuestaLower.includes("chigorodo") || respuestaLower.includes("carepa")) memoria.sujetoPrincipal = "los municipios de Urabá";
  else if (respuestaLower.includes("conflicto") || respuestaLower.includes("violencia") || respuestaLower.includes("guerrilla") || respuestaLower.includes("paramilitar")) memoria.sujetoPrincipal = "el conflicto armado";
  else if (respuestaLower.includes("musica") || respuestaLower.includes("cumbia") || respuestaLower.includes("bullerengue") || respuestaLower.includes("baile")) memoria.sujetoPrincipal = "la cultura y música tradicional";
  else if (respuestaLower.includes("puerto") || respuestaLower.includes("exportacion")) memoria.sujetoPrincipal = "la infraestructura portuaria";
  else if (respuestaLower.includes("gastronomia") || respuestaLower.includes("comida") || respuestaLower.includes("pescado") || respuestaLower.includes("arroz con coco")) memoria.sujetoPrincipal = "la gastronomía de la región";
}

export function obtenerMemoria() {
  return memoria;
}

// Inyecta el sujeto principal en la pregunta si detecta pronombres referenciales
export function aplicarContextoPrevio(preguntaNormalizada) {
  const palabras = preguntaNormalizada.split(" ");

  // 1. Manejar respuestas afirmativas cortas a sugerencias de Aruma
  const afirmativas = ["si", "claro", "por supuesto", "dale", "hazlo", "cuentame", "bueno", "vale", "asi es", "aja"];
  const esAfirmativaCorta = palabras.length <= 3 && palabras.some(p => afirmativas.includes(p));

  if (esAfirmativaCorta && memoria.ultimaSugerencia) {
    const sugerencia = memoria.ultimaSugerencia;
    memoria.ultimaSugerencia = null; // Limpiar para evitar bucles
    console.log(`[Memoria] Usuario aceptó sugerencia: ${sugerencia}`);
    return sugerencia;
  }

  if (!memoria.sujetoPrincipal) return preguntaNormalizada;

  const pronombres = [
    "el", "ella", "ellos", "ellas", "eso", "esto", "alla", "ahi", "alli",
    "como", "quienes", "donde", "cuando", "cuales", "este", "esta", "estos", "estas"
  ];

  // Si la pregunta usa un pronombre pero parece faltar el sujeto real
  const usaPronombre = palabras.some(p => pronombres.includes(p));

  if (usaPronombre) {
    console.log(`[Memoria] Inyectando contexto "${memoria.sujetoPrincipal}" a la pregunta.`);
    return preguntaNormalizada + " " + memoria.sujetoPrincipal;
  }

  return preguntaNormalizada;
}

export function setUltimaSugerencia(sugerencia) {
  memoria.ultimaSugerencia = sugerencia;
}

export function limpiarMemoriaConversacion() {
  memoria = {
    preguntas: [],
    sujetoPrincipal: null
  };
}
