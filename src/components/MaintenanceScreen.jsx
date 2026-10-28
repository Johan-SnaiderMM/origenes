import { motion } from "framer-motion";
import { useLanguage } from "../context/LanguageContext";
import ThemeToggle from "./ThemeToggle";
import { Globe } from "lucide-react";
import "../styles/maintenance.css";

/**
 * MaintenanceScreen — Pantalla de mantenimiento premium
 * Se muestra cuando VITE_MAINTENANCE_MODE=true y no hay bypass activo.
 * Bloquea toda la aplicación con una pantalla fullscreen temática.
 */
export default function MaintenanceScreen() {
    const { t, lang, toggleLang } = useLanguage();
    return (
        <div
            className="maintenance-screen"
            role="alert"
            aria-live="polite"
            aria-label="Sitio en mantenimiento"
        >
            <motion.div
                className="maintenance-card"
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                    duration: 0.45,
                    ease: [0.34, 1.56, 0.64, 1],
                }}
            >
                <div style={{ position: "absolute", top: "1.25rem", right: "1.25rem", display: "flex", gap: "0.5rem" }}>
                    <ThemeToggle />
                    <button
                        className="login-lang-toggle"
                        style={{ position: "relative", top: 0, right: 0 }}
                        onClick={toggleLang}
                        aria-label={t('navbar.lang_switch')}
                        title={t('navbar.lang_switch')}
                    >
                        <Globe size={14} />
                        <span>{lang === 'es' ? 'EN' : 'ES'}</span>
                    </button>
                </div>
                <span className="maintenance-emoji" aria-hidden="true">🌿</span>

                <h1 className="maintenance-title">
                    {t('maintenance.title')}
                </h1>

                <hr className="maintenance-accent" />

                <p className="maintenance-message">
                    {t('maintenance.message')}
                </p>

                <div className="maintenance-loading" aria-label="Cargando">
                    <span className="maintenance-dot" />
                    <span className="maintenance-dot" />
                    <span className="maintenance-dot" />
                </div>

                <p className="maintenance-footer">
                    {t('maintenance.footer')}
                </p>
            </motion.div>
        </div>
    );
}
