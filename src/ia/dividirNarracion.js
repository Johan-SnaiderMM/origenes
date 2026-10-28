export function dividirNarracion(texto) {
    if (!texto) return [];
    
    const limpio = texto.replace(/\s+/g, " ").trim();
        
        const frases = limpio
        .split(/(?<=[.?!])\s+/)
            .map(f => f.trim())
            .filter(Boolean);
            
            const resultado = [];
            let buffer = "";
            
            for (const frase of frases) {
                // Si la frase es reflexiva o de impacto → va sola
                if (frase.length > 100) {
                    if (buffer) resultado.push(buffer);
                    resultado.push(frase);
                    buffer = "";
                    continue;
                }
                
                if ((buffer + " " + frase).length < 120) {
                    buffer += (buffer ? " " : "") + frase;
                } else {
                    resultado.push(buffer);
                    buffer = frase;
                }
            }
            
            if (buffer) resultado.push(buffer);
            
            return resultado;
        }
        