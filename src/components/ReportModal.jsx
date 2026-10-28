// =====================================================
// 🚨 ReportModal.jsx — Modal de reporte con Glassmorphism
// Props: isOpen, onClose, tipo ('post'|'comentario'),
//        targetId, userEmail
// =====================================================
import { useState } from "react";
import { AlertTriangle, X, Send, Loader2 } from "lucide-react";
import { apiFetch } from "../utils/api";
import { useLanguage } from "../context/LanguageContext";
import "../styles/reportModal.css";



export default function ReportModal({ isOpen, onClose, tipo = "post", targetId, userEmail }) {
    const [motivo, setMotivo] = useState("");
    const [detalle, setDetalle] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");
    const { t } = useLanguage();

    // value stays in Spanish (DB key), label is translated
    const MOTIVOS = [
        { value: "Spam o Publicidad", emoji: "🚫", label: t("report.reason_spam") },
        { value: "Contenido Ofensivo / Violento", emoji: "🤬", label: t("report.reason_offensive") },
        { value: "Desinformación", emoji: "🤥", label: t("report.reason_misinfo") },
        { value: "Fuera de contexto / Irrelevante", emoji: "❓", label: t("report.reason_offtopic") },
    ];

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!motivo) {
            setError(t("report.error_no_reason"));
            return;
        }

        setIsSubmitting(true);
        setError("");

        try {
            const res = await apiFetch("/api/comunidad/reportar", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    tipo,
                    target_id: targetId,
                    motivo,
                    detalle: detalle.trim() || null,
                }),
            });

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error || "Error al enviar reporte");
            }

            // Reset y cerrar
            setMotivo("");
            setDetalle("");
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        if (isSubmitting) return;
        setMotivo("");
        setDetalle("");
        setError("");
        onClose();
    };

    return (
        <div className="report-overlay" onClick={handleClose}>
            <div className="report-modal" onClick={(e) => e.stopPropagation()}>
                <button className="report-close" onClick={handleClose} disabled={isSubmitting}>
                    <X size={20} />
                </button>

                <div className="report-header">
                    <div className="report-icon-wrapper">
                        <AlertTriangle size={28} className="report-icon" />
                    </div>
                    <h2>{t("report.title")}</h2>
                    <p>{tipo === "post" ? t("report.desc_post") : t("report.desc_comment")}</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="report-options">
                        {MOTIVOS.map((opcion) => (
                            <label
                                key={opcion.value}
                                className={`report-option ${motivo === opcion.value ? "selected" : ""}`}
                            >
                                <input
                                    type="radio"
                                    name="motivo"
                                    value={opcion.value}
                                    checked={motivo === opcion.value}
                                    onChange={(e) => { setMotivo(e.target.value); setError(""); }}
                                />
                                <span>{opcion.emoji} {opcion.label}</span>
                            </label>
                        ))}
                    </div>

                    <div className="report-details">
                        <label>{t("report.details_label")}</label>
                        <textarea
                            placeholder={t("report.details_placeholder")}
                            value={detalle}
                            onChange={(e) => setDetalle(e.target.value)}
                            rows="3"
                            maxLength={500}
                        />
                    </div>

                    {error && <div className="report-error">{error}</div>}

                    <div className="report-actions">
                        <button type="button" className="report-btn-cancel" onClick={handleClose} disabled={isSubmitting}>
                            {t("report.cancel")}
                        </button>
                        <button
                            type="submit"
                            className="report-btn-submit"
                            disabled={!motivo || isSubmitting}
                        >
                            {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                            {isSubmitting ? t("report.submitting") : t("report.submit")}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
