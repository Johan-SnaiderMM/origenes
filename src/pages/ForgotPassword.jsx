// =====================================================
// 🔑 ForgotPassword.jsx — Solicitar enlace de recuperación
// POST /api/auth/forgot-password
// UI: Tarjeta centrada estilo Login (tonos verdes/dorados)
// =====================================================
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, ArrowLeft, Send, KeyRound, Globe } from "lucide-react";
import { apiFetch } from "../utils/api";
import { useLanguage } from "../context/LanguageContext";
import ThemeToggle from "../components/ThemeToggle";
import "../styles/login.css";

export default function ForgotPassword() {
    const navigate = useNavigate();
    const { t, lang, toggleLang } = useLanguage();
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");

    const validateEmail = (e) => /\S+@\S+\.\S+/.test(e);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!validateEmail(email)) {
            setError(t('forgotPassword.email_invalid'));
            return;
        }

        setLoading(true);

        try {
            const res = await apiFetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim() }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Error al procesar la solicitud.");
            }

            setSent(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // ── Estado: Correo enviado ──
    if (sent) {
        return (
            <div className="login-view">
                <div className="login-card" style={{ textAlign: "center" }}>
                    <div style={{
                        width: 72, height: 72, borderRadius: "50%",
                        background: "linear-gradient(135deg, rgba(146,64,14,0.1), rgba(180,83,9,0.15))",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        margin: "0 auto 1.25rem",
                        border: "1px solid rgba(146,64,14,0.15)"
                    }}>
                        <Mail size={32} color="#92400e" />
                    </div>

                    <h2 style={{
                        fontFamily: "'Montserrat', sans-serif", fontWeight: 800,
                        color: "#1a1a1a", fontSize: "1.3rem", margin: "0 0 0.75rem"
                    }}>
                        {t('forgotPassword.sent_title')}
                    </h2>

                    <p style={{
                        color: "#5d4037", fontSize: "0.92rem", lineHeight: 1.6,
                        margin: "0 0 0.75rem"
                    }}>
                        {t('forgotPassword.sent_msg').replace('{email}', email)}
                    </p>

                    <p style={{
                        color: "#8d6e63", fontSize: "0.82rem", lineHeight: 1.5,
                        margin: "0 0 1.5rem"
                    }}>
                        {t('forgotPassword.sent_hint')}
                    </p>

                    <button
                        className="hero-btn hero-btn--primary"
                        style={{ width: "100%" }}
                        onClick={() => navigate("/login")}
                    >
                        <ArrowLeft size={16} /> {t('forgotPassword.back')}
                    </button>
                </div>
            </div>
        );
    }

    // ── Estado: Formulario ──
    return (
        <div className="login-view">
            <div className="login-card">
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
                <div style={{
                    width: 64, height: 64, borderRadius: "50%",
                    background: "linear-gradient(135deg, rgba(146,64,14,0.08), rgba(180,83,9,0.12))",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 1rem",
                    border: "1px solid rgba(146,64,14,0.1)"
                }}>
                    <KeyRound size={28} color="#92400e" />
                </div>

                <h1 className="login-card__logo" style={{ color: "#92400e", fontSize: "1.5rem" }}>
                    {t('forgotPassword.title')}
                </h1>
                <p className="login-card__subtitle" style={{ fontSize: "0.92rem", color: "#5d4037", marginBottom: "2rem" }}>
                    {t('forgotPassword.description')}
                </p>

                {error && <div className="login-error">{error}</div>}

                <form className="login-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="forgot-email">{t('forgotPassword.email_label')}</label>
                        <input
                            type="email"
                            id="forgot-email"
                            className="form-input"
                            required
                            placeholder={t('forgotPassword.email_placeholder')}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoFocus
                        />
                    </div>

                    <button
                        type="submit"
                        className="hero-btn hero-btn--primary"
                        style={{ width: "100%", marginTop: "1rem" }}
                        disabled={loading}
                    >
                        {loading ? (
                            <span className="login-loading">
                                <span className="login-spinner" />
                                {t('forgotPassword.submitting')}
                            </span>
                        ) : (
                            <>
                                <Send size={16} /> {t('forgotPassword.submit')}
                            </>
                        )}
                    </button>

                    <div className="login-footer">
                        <span className="login-footer__link" onClick={() => navigate("/login")}>
                            <ArrowLeft size={14} style={{ verticalAlign: "middle", marginRight: 4 }} />
                            {t('forgotPassword.back')}
                        </span>
                    </div>
                </form>
            </div>
        </div>
    );
}
