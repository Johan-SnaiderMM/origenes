export function humanizeTexto(texto) {
    // Simple humanization: add friendly emojis and vary phrasing
    const emojis = ["😊", "👍", "✨", "🤖", "🌟"];
    const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
    // Capitalize first letter if not already
    const capitalized = texto.charAt(0).toUpperCase() + texto.slice(1);
    return `${capitalized} ${randomEmoji}`;
}
