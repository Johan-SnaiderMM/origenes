import { useEffect, useState } from "react";

export default function Subtitles({ text, isPlaying }) {
  const [lines, setLines] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  useEffect(() => {
    if (!text) {
      setLines(["Cargando narración..."]);
      return;
    }
    
    // Divide el texto en frases
    const splitted = text
    .split(".")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l + ".");
    
    setLines(splitted);
    setCurrentIndex(0);
  }, [text]);
  
  useEffect(() => {
    if (!isPlaying) return;
    
    if (currentIndex >= lines.length - 1) return;
    
    const timer = setTimeout(() => {
      setCurrentIndex((prev) => prev + 1);
    }, 3500);
    
    return () => clearTimeout(timer);
  }, [currentIndex, isPlaying, lines.length]);
  
  return (
    <div className="bg-black/80 text-white p-4 rounded-lg w-full text-center min-h-[80px] transition-all">
    <p className="text-lg italic">
    {lines.slice(0, currentIndex + 1).join(" ")}
    </p>
    </div>
  );
}
