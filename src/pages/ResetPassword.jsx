// =====================================================
// 🔐 ResetPassword.jsx — Restablecer contraseña con token
// POST /api/auth/reset-password
// Token: extraído de ?token= en la URL via useSearchParams
// Redirect: /login tras éxito con delay de 2s
// =====================================================
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Lock, ArrowLeft, CheckCircle, AlertTriangle, Eye, EyeOff, KeyRound, Globe } from "lucide-react";
import { apiFetch } from "../utils/api";
import { useLanguage } from "../context/LanguageContext";
import ThemeToggle from "../components/ThemeToggle";
import "../styles/login.css";

export default function ResetPassword() {
    const navigate = useNavigate();
    const { t, lang, toggleLang } = useLanguage();
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    // ── Redirect automático tras éxito ──
    useEffect(() => {
        if (!success) return;
        const timer = setTimeout(() => navigate("/login"), 2500);
        return () => clearTimeout(timer);
    }, [success, navigate]);

    // ── Sin token → error ──
    if (!token) {
        return (
            <div className="login-view">
                <div className="login-card" style={{ textAlign: "center" }}>
                    <div style={{
                        width: 72, height: 72, borderRadius: "50%",
                        background: "linear-gradient(135deg, rgba(239,68,68,0.1), rgba(220,38,38,0.12))",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        margin: "0 auto 1.25rem",
                        border: "1px solid rgba(239,68,68,0.15)"
                    }}>
                        <AlertTriangle size={32} color="#ef4444" />
                    </div>

                    <h2 style={{
                        fontFamily: "'Montserrat', sans-serif", fontWeight: 800,
                        color: "#1a1a1a", fontSize: "1.3rem", margin: "0 0 0.75rem"
                    }}>
                        {t('resetPassword.invalid_title')}
                    </h2>

                    <p style={{
                        color: "#5d4037", fontSize: "0.92rem", lineHeight: 1.6,
                        margin: "0 0 1.5rem"
                    }}>
                        {t('resetPassword.invalid_msg')}
                    </p>

                    <button
                        className="hero-btn hero-btn--primary"
                        style={{ width: "100%" }}
                        onClick={() => navigate("/forgot-password")}
                    >
                        {t('resetPassword.invalid_btn')}
                    </button>

                    <div className="login-footer" style={{ marginTop: "1rem" }}>
                        <span className="login-footer__link" onClick={() => navigate("/login")}>
                            <ArrowLeft size={14} style={{ verticalAlign: "middle", marginRight: 4 }} />
                            {t('resetPassword.back')}
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    // ── Estado: Éxito ──
    if (success) {
        return (
            <div className="login-view">
                <div className="login-card" style={{ textAlign: "center" }}>
                    <div style={{
                        width: 72, height: 72, borderRadius: "50%",
                        background: "linear-gradient(135deg, rgba(27,94,32,0.1), rgba(46,125,50,0.15))",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        margin: "0 auto 1.25rem",
                        border: "1px solid rgba(27,94,32,0.12)"
                    }}>
                        <CheckCircle size={32} color="#1b5e20" />
                    </div>

                    <h2 style={{
                        fontFamily: "'Montserrat', sans-serif", fontWeight: 800,
                        color: "#1a1a1a", fontSize: "1.3rem", margin: "0 0 0.75rem"
                    }}>
                        {t('resetPassword.success_title')}
                    </h2>

                    <p style={{
                        color: "#5d4037", fontSize: "0.92rem", lineHeight: 1.6,
                        margin: "0 0 0.5rem"
                    }}>
                        {t('resetPassword.success_msg')}
                    </p>

                    <p style={{
                        color: "#8d6e63", fontSize: "0.82rem",
                        margin: "0 0 1.5rem"
                    }}>
                        {t('resetPassword.success_redirect')}
                    </p>

                    <div style={{
                        width: "100%", height: 4, borderRadius: 2,
                        background: "#e8f5e9", overflow: "hidden"
                    }}>
                        <div style={{
                            height: "100%", background: "linear-gradient(90deg, #1b5e20, #2e7d32)",
                            borderRadius: 2, animation: "resetProgress 2.5s ease-in-out forwards"
                        }} />
                    </div>

                    <style>{`
                        @keyframes resetProgress {
                            from { width: 0%; }
                            to { width: 100%; }
                        }
                    `}</style>
                </div>
            </div>
        );
    }

    // ── Submit handler ──
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (password.length < 6) {
            setError(t('resetPassword.password_short'));
            return;
        }

        if (password !== confirmPassword) {
            setError(t('resetPassword.password_mismatch'));
            return;
        }

        setLoading(true);

        try {
            const res = await apiFetch("/api/auth/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token, nuevaPassword: password }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Error al restablecer la contraseña.");
            }

            setSuccess(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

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
                    background: "linear-gradient(135deg, rgba(27,94,32,0.08), rgba(46,125,50,0.12))",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 1rem",
                    border: "1px solid rgba(27,94,32,0.1)"
                }}>
                    <KeyRound size={28} color="#1b5e20" />
                </div>

                <h1 className="login-card__logo">
                    {t('resetPassword.title')}
                </h1>
                <p className="login-card__subtitle" style={{ fontSize: "0.92rem" }}>
                    {t('resetPassword.description')}
                </p>

                {error && <div className="login-error">{error}</div>}

                <form className="login-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="new-password">{t('resetPassword.password_label')}</label>
                        <div className="password-wrapper">
                            <input
                                type={showPassword ? "text" : "password"}
                                id="new-password"
                                className="form-input"
                                required
                                minLength={6}
                                placeholder={t('resetPassword.password_placeholder')}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoFocus
                            />
                            <span
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{ cursor: "pointer" }}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </span>
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirm-password">{t('resetPassword.confirm_label')}</label>
                        <input
                            type={showPassword ? "text" : "password"}
                            id="confirm-password"
                            className="form-input"
                            required
                            minLength={6}
                            placeholder={t('resetPassword.confirm_placeholder')}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            style={{
                                borderColor: confirmPassword && password !== confirmPassword
                                    ? "#ef4444" : undefined,
                            }}
                        />
                        {confirmPassword && password !== confirmPassword && (
                            <span style={{ color: "#ef4444", fontSize: "0.8rem", fontWeight: 600, paddingLeft: "0.5rem" }}>
                                {t('resetPassword.mismatch_inline')}
                            </span>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="hero-btn hero-btn--primary"
                        style={{ width: "100%", marginTop: "1rem" }}
                        disabled={loading || (confirmPassword && password !== confirmPassword)}
                    >
                        {loading ? (
                            <span className="login-loading">
                                <span className="login-spinner" />
                                {t('resetPassword.submitting')}
                            </span>
                        ) : (
                            <>
                                <Lock size={16} /> {t('resetPassword.submit')}
                            </>
                        )}
                    </button>

                    <div className="login-footer">
                        <span className="login-footer__link" onClick={() => navigate("/login")}>
                            <ArrowLeft size={14} style={{ verticalAlign: "middle", marginRight: 4 }} />
                            {t('resetPassword.back')}
                        </span>
                    </div>
                </form>
            </div>
        </div>
    );
}
