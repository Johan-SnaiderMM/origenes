// ============================================================
// 🔐 ConfirmModal.jsx — Modal de confirmación premium
// Glassmorphism design, reemplaza window.confirm()
// Props: isOpen, title, message, contentPreview, onConfirm,
//        onCancel, confirmText, confirmColor
// ============================================================
import { useEffect, useRef } from "react";
import { AlertTriangle, Quote, X } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import "../styles/confirm-modal.css";

const COLOR_MAP = {
    red: { bg: "confirm-modal__btn--red", icon: "#ef4444" },
    amber: { bg: "confirm-modal__btn--amber", icon: "#f59e0b" },
    green: { bg: "confirm-modal__btn--green", icon: "#16a34a" },
};

export default function ConfirmModal({
    isOpen,
    title,
    message,
    contentPreview = "",
    onConfirm,
    onCancel,
    confirmText,
    confirmColor = "red",
}) {
    const dialogRef = useRef(null);
    const { t } = useLanguage();
    const resolvedTitle = title || t("confirm.title");
    const resolvedMessage = message || t("confirm.message");
    const resolvedConfirmText = confirmText || t("confirm.confirm_btn");
    const colors = COLOR_MAP[confirmColor] || COLOR_MAP.red;

    // Trap focus & close on Escape
    useEffect(() => {
        if (!isOpen) return;
        const handleKey = (e) => {
            if (e.key === "Escape") onCancel?.();
        };
        document.addEventListener("keydown", handleKey);
        dialogRef.current?.focus();
        // Prevent body scroll
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", handleKey);
            document.body.style.overflow = "";
        };
    }, [isOpen, onCancel]);

    if (!isOpen) return null;

    return (
        <div className="confirm-modal__backdrop" onClick={onCancel} role="dialog" aria-modal="true" aria-label={resolvedTitle}>
            <div className="confirm-modal__card" onClick={(e) => e.stopPropagation()} ref={dialogRef} tabIndex={-1}>
                {/* Close X */}
                <button className="confirm-modal__close" onClick={onCancel} aria-label={t("confirm.close")}>
                    <X size={18} />
                </button>

                {/* Icon */}
                <div className="confirm-modal__icon-wrap" style={{ "--icon-color": colors.icon }}>
                    <AlertTriangle size={28} color={colors.icon} />
                </div>

                {/* Content */}
                <h3 className="confirm-modal__title">{resolvedTitle}</h3>
                <p className="confirm-modal__message">{resolvedMessage}</p>

                {/* Content Preview — shows the affected content */}
                {contentPreview && (
                    <div className="confirm-modal__preview" style={{ "--accent": colors.icon }}>
                        <Quote size={14} className="confirm-modal__preview-icon" />
                        <p className="confirm-modal__preview-text">{contentPreview}</p>
                    </div>
                )}

                {/* Actions */}
                <div className="confirm-modal__actions">
                    <button className="confirm-modal__btn confirm-modal__btn--cancel" onClick={onCancel}>
                        {t("confirm.cancel_btn")}
                    </button>
                    <button className={`confirm-modal__btn ${colors.bg}`} onClick={onConfirm}>
                        {resolvedConfirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}
