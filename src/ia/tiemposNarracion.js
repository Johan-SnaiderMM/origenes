export function calcularDuracion(fragmento) {
    const palabras = fragmento.split(" ").length;
    
    // Velocidad humana promedio: 150–170 palabras/min
    const palabrasPorSegundo = 2.5;
    
    const segundos = palabras / palabrasPorSegundo;
    
    // mínimo y máximo para que no se sienta raro
    return Math.min(Math.max(segundos, 2.5), 8);
}
