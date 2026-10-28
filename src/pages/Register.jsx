import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, ShieldCheck, ArrowLeft, Loader2, Globe } from "lucide-react";
import { apiFetch } from "../utils/api";
import { useLanguage } from "../context/LanguageContext";
import ThemeToggle from "../components/ThemeToggle";
import "../styles/register.css";

const municipiosUraba = [
  "Apartadó", "Turbo", "Carepa", "Chigorodó", "Necoclí", "Mutatá",
  "San Pedro de Urabá", "Arboletes", "San Juan de Urabá",
  "Vigía del Fuerte", "Murindó"
];

const institucionesPorMunicipio = {
  Apartadó: [
    "I.E. San Francisco de Asís",
    "I.E. San Pedro Claver",
    "I.E. Antonio Roldán Betancur",
    "I.E. Cadena Las Playas",
    "I.E. Madre Laura",
    "Colegio Cooperativo San Francisco"
  ],
  Turbo: [
    "I.E. Turbo",
    "I.E. Gonzalo Mejía",
    "I.E. Francisco Pizarro",
    "I.E. Angel Milán Perea",
    "I.E. José Joaquín Vélez",
    "I.E. Santa Fe (Corregimiento)"
  ],
  Carepa: [
    "I.E. Colombia",
    "I.E. José María Muñoz Flórez",
    "I.E.R. Piedras Blancas",
    "I.E.R. Villa Nelly",
    "Colegio Militar General Gustavo Rojas Pinilla"
  ],
  Chigorodó: [
    "I.E. Agrícola de Urabá",
    "I.E. Juan Evangelista Berrío",
    "I.E. María Auxiliadora",
    "I.E. Los Andes",
    "I.E. Chigorodó"
  ],
  Necoclí: [
    "I.E. Antonio Roldán Betancur",
    "I.E. Eduardo Espitia Romero",
    "I.E.R. El Totumo",
    "I.E.R. Zapata",
    "I.E.R. Las Changas"
  ],
  Mutatá: [
    "I.E. Mutatá",
    "I.E.R. La Inmaculada Caucheras",
    "I.E.R. Pavarandogrande",
    "I.E.R. Bejuquillo"
  ],
  "San Pedro de Urabá": [
    "I.E. San Pedro de Urabá",
    "I.E.R. El Tomate",
    "I.E.R. Alto de las Flores"
  ],
  Arboletes: [
    "I.E. José Manuel Restrepo",
    "I.E. Miguel Vicente Garrido",
    "I.E.R. La Candelaria",
    "I.E.R. Pajillal"
  ],
  "San Juan de Urabá": [
    "I.E. San Juan de Urabá",
    "I.E.R. Belén",
    "I.E.R. Damaquiel"
  ],
  "Vigía del Fuerte": [
    "I.E. Vigía del Fuerte",
    "I.E. San Antonio de Padua",
    "I.E.R. Buchadó"
  ],
  Murindó: [
    "I.E. Murindó",
    "I.E.R. Bartolomé Cataño",
    "I.E.R. Leguizamo"
  ]
};

const universidadesPorMunicipio = {
  Apartadó: [
    "Universidad de Antioquia (Seccional Urabá)",
    "Politécnico Colombiano Jaime Isaza Cadavid",
    "UNIMINUTO Urabá",
    "Universidad Cooperativa de Colombia (UCC)",
    "SENA Regional Urabá",
    "IU Digital de Antioquia",
    "Universidad Católica Luis Amigó",
    "UNAD",
    "FESU"
  ],
  Turbo: [
    "Universidad de Antioquia (Sede Mar)",
    "SENA Complejo Tecnológico",
    "Politécnico Colombiano Jaime Isaza Cadavid",
    "UNAD",
    "UNIMINUTO",
    "Corporación Universitaria Remington",
    "IU Digital de Antioquia"
  ],
  Carepa: [
    "Politécnico Colombiano Jaime Isaza Cadavid (Sede Carepa)",
    "SENA",
    "UNAD",
    "IU Digital de Antioquia"
  ],
  Chigorodó: [
    "SENA Centro Agropecuario",
    "UNIMINUTO",
    "UNAD",
    "IU Digital de Antioquia"
  ],
  Necoclí: [
    "UNAD",
    "SENA (Formación Técnica)",
    "IU Digital de Antioquia",
    "Politécnico Colombiano Jaime Isaza Cadavid (Extensión)"
  ],
  Mutatá: ["UNAD", "IU Digital de Antioquia", "SENA (Convenios)"],
  Arboletes: ["UNAD", "IU Digital de Antioquia", "Universidad de Córdoba (Convenio)"],
  "San Pedro de Urabá": ["UNAD", "IU Digital de Antioquia", "SENA"],
  "San Juan de Urabá": ["UNAD", "IU Digital de Antioquia"],
  "Vigía del Fuerte": ["IU Digital de Antioquia", "ESAP (Urabá)", "UNAD"],
  Murindó: ["IU Digital de Antioquia", "UNAD"]
};

export default function Register() {
  const navigate = useNavigate();
  const { t, lang, toggleLang } = useLanguage();

  // ✅ Estados
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rol, setRol] = useState("");
  const [municipio, setMunicipio] = useState("");
  const [institucion, setInstitucion] = useState("");
  const [error, setError] = useState("");
  const [registrationDone, setRegistrationDone] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!/\S+@\S+\.\S+/.test(email)) return setError(t('register.email_invalid'));
    if (password.length < 6) return setError(t('register.password_short'));
    if (password !== confirmPassword) return setError(t('register.password_mismatch'));
    if (!rol) return setError(t('register.select_role'));
    if (!municipio) return setError(t('register.select_municipality'));
    if ((["estudiante", "docente", "estudiante_universitario"].includes(rol)) && !institucion)
      return setError(t('register.select_institution'));

    setIsSubmitting(true);

    try {
      const response = await apiFetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, rol, municipio, institucion })
      });

      const data = await response.json();

      if (!response.ok) {
        setIsSubmitting(false);
        return setError(data.error || t('register.error_generic'));
      }

      // Registro exitoso — NO redirigir, mostrar pantalla de verificación
      setRegisteredEmail(email);
      setRegistrationDone(true);
    } catch (err) {
      setIsSubmitting(false);
      setError(t('register.error_server'));
    }
  };

  // ── UI de Verificación Pendiente ──
  if (registrationDone) {
    return (
      <div className="register-view">
        <div className="register-card" style={{ textAlign: "center", maxWidth: 440 }}>
          <div style={{
            width: 80, height: 80, borderRadius: "50%",
            background: "linear-gradient(135deg, rgba(27,94,32,0.1), rgba(46,125,50,0.18))",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 1.25rem"
          }}>
            <Mail size={36} color="#1b5e20" />
          </div>
          <h2 style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800, color: "#1a1a1a", fontSize: "1.4rem", margin: "0 0 0.5rem" }}>
            {t('register.almost_ready')}
          </h2>
          <p style={{ color: "#5d4037", fontSize: "0.95rem", lineHeight: 1.6, margin: "0 0 0.75rem" }}>
            {t('register.verification_sent')}
          </p>
          <p style={{
            padding: "0.6rem 1rem", background: "rgba(27,94,32,0.06)",
            borderRadius: "0.5rem", fontWeight: 700, color: "#1b5e20",
            fontSize: "0.95rem", margin: "0 0 1rem", wordBreak: "break-all"
          }}>
            {registeredEmail}
          </p>
          <p style={{ color: "#8d6e63", fontSize: "0.82rem", lineHeight: 1.5, margin: "0 0 1.5rem" }}>
            {t('register.check_email')}
          </p>
          <div style={{
            padding: "0.75rem 1rem", background: "rgba(27,94,32,0.05)",
            borderRadius: "0.75rem", display: "flex", alignItems: "center",
            gap: "0.5rem", justifyContent: "center", marginBottom: "1.5rem",
            border: "1px solid rgba(27,94,32,0.1)"
          }}>
            <ShieldCheck size={16} color="#2e7d32" />
            <span style={{ fontSize: "0.78rem", color: "#2e7d32", fontWeight: 600 }}>
              {t('register.account_created')}
            </span>
          </div>
          <button
            className="hero-btn hero-btn--primary"
            style={{ width: "100%", marginBottom: "0.75rem" }}
            onClick={() => navigate("/login")}
          >
            <ArrowLeft size={16} /> {t('register.go_login')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="register-view">
      {/* ── Overlay de carga mientras se registra y envía el correo ── */}
      {isSubmitting && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 9999,
          background: "rgba(255,255,255,0.85)",
          backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)",
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          gap: "1.25rem"
        }}>
          <div style={{
            width: 80, height: 80, borderRadius: "50%",
            background: "linear-gradient(135deg, rgba(27,94,32,0.1), rgba(46,125,50,0.18))",
            display: "flex", alignItems: "center", justifyContent: "center",
            animation: "pulse 1.5s ease-in-out infinite"
          }}>
            <Loader2 size={36} color="#1b5e20" style={{ animation: "spin 1s linear infinite" }} />
          </div>
          <p style={{
            fontFamily: "'Montserrat', sans-serif", fontWeight: 700,
            color: "#1b5e20", fontSize: "1.1rem", margin: 0
          }}>
            {t('register.creating')}
          </p>
          <p style={{ color: "#8d6e63", fontSize: "0.85rem", margin: 0, textAlign: "center", maxWidth: 300 }}>
            {t('register.creating_desc')}
          </p>
          <style>{`
            @keyframes spin {
              from { transform: rotate(0deg); }
              to   { transform: rotate(360deg); }
            }
            @keyframes pulse {
              0%, 100% { opacity: 1; }
              50%      { opacity: 0.5; }
            }
          `}</style>
        </div>
      )}

      <div className="register-card">
        {/* Language / Theme toggle */}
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
        <h1 className="register-card__logo">
          {t('register.logo')}
        </h1>
        <h2 className="register-card__subtitle">
          {t('register.subtitle')}
        </h2>

        <form onSubmit={handleRegister} className="register-form">
          {error && <div className="register-error">{error}</div>}

          {/* Nombre completo */}
          <div className="register-form__full">
            <label htmlFor="name">{t('register.name_label')}</label>
            <input
              type="text"
              id="name"
              placeholder={t('register.name_placeholder')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* Rol */}
          <div className="register-form__full">
            <label htmlFor="rol">{t('register.role_label')}</label>
            <select
              id="rol"
              value={rol}
              onChange={(e) => {
                setRol(e.target.value);
                setInstitucion("");
              }}
              required
            >
              <option value="">{t('register.role_placeholder')}</option>
              <option value="estudiante">{t('register.role_student')}</option>
              <option value="docente">{t('register.role_teacher')}</option>
              <option value="estudiante_universitario">{t('register.role_uni_student')}</option>
              <option value="visitante">{t('register.role_visitor')}</option>
              <option value="investigador">{t('register.role_researcher')}</option>
            </select>
          </div>

          {/* Municipio */}
          <div>
            <label htmlFor="municipio">{t('register.municipality_label')}</label>
            <select
              id="municipio"
              value={municipio}
              onChange={(e) => {
                setMunicipio(e.target.value);
                setInstitucion("");
              }}
              required
            >
              <option value="">{t('register.municipality_placeholder')}</option>
              {municipiosUraba.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </div>

          {/* Institución Dinámica */}
          <div>
            {((rol === "estudiante" || rol === "docente" || rol === "estudiante_universitario")) ? (
              <>
                <label htmlFor="institucion">
                  {rol === "estudiante_universitario" ? t('register.university_label') : t('register.institution_label')}
                </label>
                <select
                  id="institucion"
                  disabled={!municipio}
                  value={institucion}
                  onChange={(e) => setInstitucion(e.target.value)}
                  required
                >
                  <option value="">
                    {!municipio ? t('register.institution_no_muni') : t('register.institution_placeholder')}
                  </option>
                  {(rol === "estudiante_universitario"
                    ? universidadesPorMunicipio[municipio]
                    : institucionesPorMunicipio[municipio]
                  )?.map((inst) => (
                    <option key={inst}>{inst}</option>
                  ))}
                </select>
              </>
            ) : (
              // Espaciador si no aplica institución
              <div style={{ visibility: "hidden" }}>
                <label>—</label>
                <input readOnly />
              </div>
            )}
          </div>

          {/* Correo - Ocupa toda la fila */}
          <div className="register-form__full">
            <label htmlFor="email">{t('register.email_label')}</label>
            <input
              type="email"
              id="email"
              placeholder={t('register.email_placeholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Contraseñas */}
          <div>
            <label htmlFor="password">{t('register.password_label')}</label>
            <input
              type="password"
              id="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="confirmPassword">{t('register.confirm_label')}</label>
            <input
              type="password"
              id="confirmPassword"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <div className="register-footer">
            <button type="submit" className="hero-btn hero-btn--primary" disabled={isSubmitting}>
              {isSubmitting ? t('register.submitting') : t('register.submit')}
            </button>
            <span
              className="register-footer__link"
              onClick={() => navigate("/login")}
            >
              {t('register.login_link')}
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}
