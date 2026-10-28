// ============================================================
// 🌍 LanguageContext.jsx — Motor i18n nativo (cero dependencias)
//
// Provee:
//   - lang: 'es' | 'en'
//   - toggleLang(): alterna el idioma y persiste en localStorage
//   - t(key, params): traduce claves anidadas con interpolación
//
// Fallback chain: en.js → es.js → clave cruda
// ============================================================
import { createContext, useContext, useState, useCallback, useMemo } from "react";
import es from "../i18n/es";
import en from "../i18n/en";

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
    const [lang, setLang] = useState(() => {
        try {
            const stored = localStorage.getItem("origenes_lang");
            if (stored === "es" || stored === "en") return stored;
            return navigator.language?.startsWith("es") ? "es" : "en";
        } catch {
            return "es";
        }
    });

    const toggleLang = useCallback(() => {
        setLang((prev) => {
            const next = prev === "es" ? "en" : "es";
            try { localStorage.setItem("origenes_lang", next); } catch { /* SSR safe */ }
            return next;
        });
    }, []);

    const t = useCallback(
        (key, params) => {
            const dict = lang === "es" ? es : en;

            // Resolve nested key (e.g. "navbar.greeting")
            let val = key.split(".").reduce((obj, k) => obj?.[k], dict);

            // Fallback: try Spanish dict → raw key
            if (val === undefined) {
                val = key.split(".").reduce((obj, k) => obj?.[k], es);
                if (val === undefined) {
                    if (import.meta.env?.DEV) console.warn(`[i18n] Missing key: "${key}"`);
                    return key;
                }
            }

            // Interpolation: replace {param} with values
            if (typeof val === "string" && params) {
                for (const [k, v] of Object.entries(params)) {
                    val = val.replaceAll(`{${k}}`, String(v));
                }
            }

            return val;
        },
        [lang]
    );

    const value = useMemo(() => ({ lang, toggleLang, t }), [lang, toggleLang, t]);

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const ctx = useContext(LanguageContext);
    if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
    return ctx;
}
