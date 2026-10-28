import { useEffect, useState, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { apiFetch } from "../utils/api";
import { useLanguage } from "../context/LanguageContext";
import "../styles/login.css";

/**
 * Página de verificación de correo electrónico.
 * Se accede desde el enlace enviado por Nodemailer:
 *   /verificar?token=<uuid>
 *
 * Llama al backend GET /api/auth/verify/:token y muestra
 * el resultado (éxito o error) con un botón para ir al login.
 *
 * NOTA: Se usa una ref para evitar que React.StrictMode (dev)
 * ejecute el fetch dos veces — la segunda llamada fallaría porque
 * el token ya fue consumido en la primera.
 */
export default function VerificarCorreo() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { t } = useLanguage();
    const hasFetched = useRef(false);

    const [status, setStatus] = useState("loading"); // loading | success | error
    const [message, setMessage] = useState("");
    const [userName, setUserName] = useState("");

    useEffect(() => {
        // Guardia: solo ejecutar una vez (StrictMode monta 2 veces en dev)
        if (hasFetched.current) return;
        hasFetched.current = true;

        const token = searchParams.get("token");

        if (!token) {
            setStatus("error");
            setMessage(t('verify.missing_token'));
            return;
        }

        // Llamar al backend para verificar el token
        apiFetch(`/api/auth/verify/${token}`)
            .then(async (res) => {
                const data = await res.json();
                if (res.ok && data.verified) {
                    setStatus("success");
                    setMessage(data.message || t('verify.success_default'));
                    setUserName(data.name || "");
                } else {
                    setStatus("error");
                    setMessage(data.error || t('verify.invalid_token'));
                }
            })
            .catch(() => {
                setStatus("error");
                setMessage(t('verify.server_error'));
            });
    }, [searchParams, t]);

    return (
        <div className="login-view">
            <div className="login-card" style={{ textAlign: "center" }}>

                {/* ── Estado: Cargando ── */}
                {status === "loading" && (
                    <>
                        <div style={{
                            width: 72, height: 72, borderRadius: "50%",
                            background: "linear-gradient(135deg, rgba(27,94,32,0.08), rgba(46,125,50,0.12))",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            margin: "0 auto 1.5rem",
                            animation: "pulse 1.5s ease-in-out infinite"
                        }}>
                            <Loader2 size={32} color="#1b5e20" style={{ animation: "spin 1s linear infinite" }} />
                        </div>
                        <h2 style={{
                            fontFamily: "'Montserrat', sans-serif", fontWeight: 800,
                            color: "#1a1a1a", fontSize: "1.3rem", margin: "0 0 0.5rem"
                        }}>
                            {t('verify.loading')}
                        </h2>
                        <p style={{ color: "#8d6e63", fontSize: "0.88rem" }}>
                            {t('verify.wait')}
                        </p>
                    </>
                )}

                {/* ── Estado: Éxito ── */}
                {status === "success" && (
                    <>
                        <div style={{
                            width: 72, height: 72, borderRadius: "50%",
                            background: "linear-gradient(135deg, rgba(22,163,74,0.1), rgba(34,197,94,0.15))",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            margin: "0 auto 1.5rem"
                        }}>
                            <CheckCircle size={36} color="#16a34a" />
                        </div>
                        <h2 style={{
                            fontFamily: "'Montserrat', sans-serif", fontWeight: 800,
                            color: "#1a1a1a", fontSize: "1.3rem", margin: "0 0 0.5rem"
                        }}>
                            {t('verify.success_title')}
                        </h2>
                        {userName && (
                            <p style={{ color: "#5d4037", fontSize: "0.95rem", margin: "0 0 0.5rem" }}>
                                {t('verify.welcome')} <strong style={{ color: "#1b5e20" }}>{userName}</strong>
                            </p>
                        )}
                        <p style={{ color: "#8d6e63", fontSize: "0.88rem", lineHeight: 1.6, margin: "0 0 2rem" }}>
                            {message}
                        </p>
                        <button
                            className="hero-btn hero-btn--primary"
                            style={{ width: "100%" }}
                            onClick={() => navigate("/login")}
                        >
                            {t('verify.btn_login')}
                        </button>
                    </>
                )}

                {/* ── Estado: Error ── */}
                {status === "error" && (
                    <>
                        <div style={{
                            width: 72, height: 72, borderRadius: "50%",
                            background: "linear-gradient(135deg, rgba(220,38,38,0.08), rgba(239,68,68,0.12))",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            margin: "0 auto 1.5rem"
                        }}>
                            <XCircle size={36} color="#dc2626" />
                        </div>
                        <h2 style={{
                            fontFamily: "'Montserrat', sans-serif", fontWeight: 800,
                            color: "#1a1a1a", fontSize: "1.3rem", margin: "0 0 0.5rem"
                        }}>
                            {t('verify.error_title')}
                        </h2>
                        <p style={{ color: "#dc2626", fontSize: "0.88rem", lineHeight: 1.6, margin: "0 0 1rem" }}>
                            {message}
                        </p>
                        <p style={{ color: "#8d6e63", fontSize: "0.82rem", lineHeight: 1.5, margin: "0 0 2rem" }}>
                            {t('verify.error_desc')}
                        </p>
                        <button
                            className="hero-btn hero-btn--primary"
                            style={{ width: "100%" }}
                            onClick={() => navigate("/login")}
                        >
                            {t('verify.btn_to_login')}
                        </button>
                    </>
                )}
            </div>

            {/* Animaciones inline */}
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
    );
}
