// ============================================================
// 🌗 ThemeToggle.jsx — Botón de alternancia Claro/Oscuro
//
// Persiste la preferencia en localStorage y aplica/quita
// la clase "dark" en <html> para que los selectores CSS
// (.dark .selector) y los prefijos dark: de Tailwind funcionen.
// ============================================================
import { useState, useEffect } from "react";
import "../styles/themeToggle.css";

export default function ThemeToggle() {
    const [dark, setDark] = useState(() => {
        // Preferencia guardada o preferencia del sistema
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem("theme");
            if (saved) return saved === "dark";
            return window.matchMedia("(prefers-color-scheme: dark)").matches;
        }
        return false;
    });

    useEffect(() => {
        const root = document.documentElement;
        if (dark) {
            root.classList.add("dark");
            localStorage.setItem("theme", "dark");
        } else {
            root.classList.remove("dark");
            localStorage.setItem("theme", "light");
        }
    }, [dark]);

    return (
        <button
            onClick={() => setDark((d) => !d)}
            className="theme-toggle"
            title={dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            aria-label={dark ? "Activar modo claro" : "Activar modo oscuro"}
        >
            {dark ? (
                /* Sol — Modo claro */
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <circle cx="12" cy="12" r="5" />
                    <path strokeLinecap="round" d="M12 1v2m0 18v2m-9-11H1m22 0h-2m-2.636-7.364L16.95 5.636M7.05 16.95l-1.414 1.414M18.364 18.364l-1.414-1.414M5.636 7.05 4.222 5.636" />
                </svg>
            ) : (
                /* Luna — Modo oscuro */
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z" />
                </svg>
            )}
        </button>
    );
}
