import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, ArrowLeft, ShieldCheck, Globe } from "lucide-react";
import { apiFetch } from "../utils/api";
import { useLanguage } from "../context/LanguageContext";
import ThemeToggle from "../components/ThemeToggle";
import { clearSession, enterGuestMode } from "../utils/session";
import "../styles/login.css";

export default function Login() {
    const navigate = useNavigate();
    const { t, lang, toggleLang } = useLanguage();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [infoAction, setInfoAction] = useState("");
    const [needsVerification, setNeedsVerification] = useState(false);
    const [pendingEmail, setPendingEmail] = useState("");
    const [loading, setLoading] = useState(false);

    const validateEmail = (email) => /\S+@\S+\.\S+/.test(email);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");

        if (!validateEmail(email)) {
            setError(t('login.email_invalid'));
            return;
        }

        setLoading(true);

        try {
            const response = await apiFetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                // Bloqueo por correo no verificado
                if (response.status === 403 && data.error === "EMAIL_NOT_VERIFIED") {
                    setPendingEmail(email);
                    setNeedsVerification(true);
                    setLoading(false);
                    return;
                }
                setError(data.message || data.error || t('login.error_generic'));
                setLoading(false);
                return;
            }

            // Login Exitoso
            clearSession();
            localStorage.setItem("authToken", data.token);
            localStorage.setItem("userEmail", data.email);
            localStorage.setItem("userName", data.name);
            localStorage.setItem("userRol", data.rol);
            localStorage.setItem("userId", data.id);

            navigate("/");
        } catch (err) {
            setError(t('login.error_server'));
        } finally {
            setLoading(false);
        }
    };

    // ── UI de Verificación Pendiente ──
    if (needsVerification) {
        return (
            <div className="login-view">
                <div className="login-card" style={{ textAlign: "center" }}>
                    <div style={{
                        width: 72, height: 72, borderRadius: "50%",
                        background: "linear-gradient(135deg, rgba(27,94,32,0.1), rgba(46,125,50,0.15))",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        margin: "0 auto 1.25rem"
                    }}>
                        <Mail size={32} color="#1b5e20" />
                    </div>
                    <h2 style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800, color: "#1a1a1a", fontSize: "1.3rem", margin: "0 0 0.5rem" }}>
                        {t('login.almost_ready')}
                    </h2>
                    <p style={{ color: "#5d4037", fontSize: "0.92rem", lineHeight: 1.6, margin: "0 0 1rem" }}>
                        {t('login.verification_sent')}<br />
                        <strong style={{ color: "#1b5e20" }}>{pendingEmail}</strong>
                    </p>
                    <p style={{ color: "#8d6e63", fontSize: "0.82rem", lineHeight: 1.5, margin: "0 0 1.5rem" }}>
                        {t('login.check_email')}
                    </p>
                    <div style={{
                        padding: "0.75rem 1rem", background: "rgba(27,94,32,0.06)",
                        borderRadius: "0.75rem", display: "flex", alignItems: "center",
                        gap: "0.5rem", justifyContent: "center", marginBottom: "1.5rem"
                    }}>
                        <ShieldCheck size={16} color="#2e7d32" />
                        <span style={{ fontSize: "0.78rem", color: "#2e7d32", fontWeight: 600 }}>
                            {t('login.account_created')}
                        </span>
                    </div>
                    <button
                        className="hero-btn hero-btn--primary"
                        style={{ width: "100%" }}
                        onClick={() => { setNeedsVerification(false); setError(""); }}
                    >
                        <ArrowLeft size={16} /> {t('login.back')}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="login-view">
            <div className="login-card">
                {/* Language toggle */}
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
                <h1 className="login-card__logo">
                    {t('login.logo')}
                </h1>
                <h2 className="login-card__subtitle">
                    {t('login.welcome')}
                </h2>

                {error && (
                    <div className="login-error">
                        {error}
                    </div>
                )}

                {infoAction && (
                    <div className="login-info">
                        {infoAction}
                    </div>
                )}

                <form className="login-form" onSubmit={handleLogin}>
                    <div className="form-group">
                        <label htmlFor="email">{t('login.email_label')}</label>
                        <input
                            type="email"
                            id="email"
                            className="form-input"
                            required
                            placeholder={t('login.email_placeholder')}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">{t('login.password_label')}</label>
                        <div className="password-wrapper">
                            <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                className="form-input"
                                required
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <span
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? "👁️‍🗨️" : "👁️"}
                            </span>
                        </div>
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
                                {t('login.loading')}
                            </span>
                        ) : (
                            t('login.submit')
                        )}
                    </button>

                    <button
                        type="button"
                        className="login-guest-btn"
                        id="login-guest-btn"
                        onClick={() => { enterGuestMode(); navigate("/"); }}
                    >
                        {t('login.guest_btn')}
                    </button>
                    <p className="login-guest-note">{t('login.guest_note')}</p>

                    <div className="login-footer">
                        <span className="login-footer__link" onClick={() => navigate("/register")}>
                            {t('login.register_link')}
                        </span>
                        <span className="login-footer__sublink" onClick={() => navigate("/forgot-password")}>
                            {t('login.forgot_link')}
                        </span>
                    </div>
                </form>
            </div>
        </div>
    );
}
