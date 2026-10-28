// ============================================================
// 🧭 Navbar — Barra de navegación principal (i18n)
// Props:
//   onBack     : función botón de acción (si no se pasa → cierra sesión)
//   backLabel  : texto del botón derecho  (default: uses t())
//   subtitulo  : línea secundaria debajo del nombre de la app
//   modo       : "solo" | "grupo" — muestra indicador de modo
// ============================================================

import md5 from "md5";
import { useEffect, useState, useRef } from "react";
import { Globe, Menu, X } from "lucide-react";
import "../styles/navbar.css";
import ThemeToggle from "./ThemeToggle";
import NotificationBell from "./NotificationBell";
import { useLanguage } from "../context/LanguageContext";

// Icono de mapa para el botón "Volver"
function IconBack() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13"
      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
  );
}

// Icono de logout
function IconExit() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13"
      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  );
}

// Pill de modo de recorrido
function ModoPill({ modo, t }) {
  if (!modo) return null;
  const esSolo = modo === "solo";
  return (
    <span className={`navbar__mode-pill ${esSolo ? "navbar__mode-pill--solo" : "navbar__mode-pill--grupo"}`}>
      {esSolo ? t("navbar.mode_solo") : t("navbar.mode_group")}
    </span>
  );
}

export default function Navbar({ onBack, backLabel, subtitulo, modo }) {
  const { lang, toggleLang, t } = useLanguage();
  const email = localStorage.getItem("userEmail");
  const fullName = localStorage.getItem("userName") || "";
  const [firstName, setFirstName] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Use provided backLabel or default from i18n
  const resolvedLabel = backLabel || t("navbar.logout");

  const avatarUrl = email
    ? `https://www.gravatar.com/avatar/${md5(email.trim().toLowerCase())}?d=identicon`
    : null;

  useEffect(() => {
    if (fullName) setFirstName(fullName.trim().split(" ")[0]);
  }, [fullName]);

  // Close mobile menu on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  // Close mobile menu on resize above breakpoint
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 600) setMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleAction = onBack
    ? onBack
    : () => {
      localStorage.removeItem("authToken");
      localStorage.removeItem("userEmail");
      localStorage.removeItem("userName");
      localStorage.removeItem("userRol");
      localStorage.removeItem("userId");
      window.location.href = "/login";
    };

  const isBack = !!onBack;

  return (
    <nav className="navbar" role="navigation" aria-label="Barra principal">

      {/* ── Zona izquierda: marca + subtítulo ── */}
      <div className="navbar__left">
        <div className="navbar__brand">
          <span className="navbar__brand-icon" aria-hidden="true">🌿</span>
          <span className="navbar__brand-text">{t("navbar.brand")}</span>
        </div>
        {subtitulo && (
          <span className="navbar__subtitle" title={subtitulo}>
            {subtitulo}
          </span>
        )}
      </div>

      {/* ── Zona central-derecha: campana + hamburguesa (siempre visibles) ── */}
      <div className="navbar__always-visible">
        <NotificationBell />

        {/* Hamburger button (mobile only) */}
        <button
          className="navbar__hamburger"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* ── Zona derecha: modo + saludo + avatar + botón ── */}
      <div
        className={`navbar__right ${menuOpen ? "navbar__right--open" : ""}`}
        ref={menuRef}
      >
        <ModoPill modo={modo} t={t} />
        <ThemeToggle />

        {/* Language toggle */}
        <button
          className="navbar__lang-toggle"
          onClick={toggleLang}
          aria-label={t("navbar.lang_switch")}
          title={t("navbar.lang_switch")}
        >
          <Globe size={15} />
          <span>{lang === "es" ? "EN" : "ES"}</span>
        </button>

        {firstName && (
          <span className="navbar__greeting">
            {t("navbar.greeting", { name: firstName })}
          </span>
        )}

        {avatarUrl && (
          <img
            src={avatarUrl}
            alt={`Avatar de ${firstName || "usuario"}`}
            className="navbar__avatar"
          />
        )}

        <button
          className={`navbar__action-btn ${isBack ? "navbar__action-btn--back" : "navbar__action-btn--exit"}`}
          onClick={() => { handleAction(); setMenuOpen(false); }}
          aria-label={resolvedLabel}
        >
          {isBack ? <IconBack /> : <IconExit />}
          <span className="navbar__action-label">{resolvedLabel}</span>
        </button>
      </div>

    </nav>
  );
}
