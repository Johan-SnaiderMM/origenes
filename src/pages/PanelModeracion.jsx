// =====================================================
// 🛡️ PanelModeracion.jsx — Dashboard de moderación
// RBAC: Solo administradores autorizados.
// Fetch: GET /api/comunidad/moderacion
// Acciones: Ocultar, Eliminar (ConfirmModal), Ignorar
// =====================================================
import { useState, useEffect } from "react";
import {
    ShieldAlert, Trash2, EyeOff, ShieldCheck, Loader2,
    ArrowLeft, AlertOctagon, CheckCircle, MessageSquare, FileText, Globe
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import ConfirmModal from "../components/ConfirmModal";
import ThemeToggle from "../components/ThemeToggle";
import { useLanguage } from "../context/LanguageContext";
import { apiFetch } from "../utils/api";
import "../styles/panelModeracion.css";

// ── Lista de administradores autorizados ──
const ADMIN_EMAILS = [
    "admin3@example.com",
    "admin1@example.com",
    "admin2@example.com",
    "admin4@example.com",
    "admin5@example.com",
    "admin6@example.com",
];

export default function PanelModeracion() {
    const navigate = useNavigate();
    const { t, lang, toggleLang } = useLanguage();
    const userEmail = (localStorage.getItem("userEmail") || "").trim().toLowerCase();
    const isAdmin = ADMIN_EMAILS.includes(userEmail);

    // ── State ──
    const [reportes, setReportes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null); // "tipo-targetId"
    const [toast, setToast] = useState(null);

    // ── ConfirmModal state ──
    const [confirmModal, setConfirmModal] = useState({
        open: false, title: "", message: "", contentPreview: "",
        confirmText: "", confirmColor: "red", onConfirm: null,
    });

    // ── RBAC Guard ──
    useEffect(() => {
        if (!isAdmin) return;
        const token = localStorage.getItem("authToken");
        if (!token) { navigate("/login"); return; }
        cargarReportes();
    }, [isAdmin]);

    // ══════════════════════════════════════
    //  API CALLS
    // ══════════════════════════════════════

    const cargarReportes = async () => {
        try {
            setLoading(true);
            const res = await apiFetch(`/api/comunidad/moderacion`);
            if (res.ok) {
                setReportes(await res.json());
            } else if (res.status === 401 || res.status === 403) {
                localStorage.removeItem("authToken");
                navigate("/login");
            }
        } catch (err) {
            console.error("Error cargando reportes:", err);
        } finally {
            setLoading(false);
        }
    };

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(null), 3000);
    };

    const getKey = (r) => `${r.tipo}-${r.target_id}`;

    // ── Acción: Ocultar contenido ──
    const handleOcultar = async (reporte) => {
        const key = getKey(reporte);
        setActionLoading(key);

        try {
            const endpoint = reporte.tipo === "post"
                ? `/api/comunidad/post/${reporte.target_id}/estado`
                : `/api/comunidad/comentario/${reporte.target_id}/estado`;

            const res = await apiFetch(endpoint, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ estado: "oculto" }),
            });

            if (!res.ok) throw new Error("Error al ocultar");

            // Actualizar estado local
            setReportes(prev =>
                prev.map(r => getKey(r) === key ? { ...r, estado: "oculto" } : r)
            );
            showToast(t('admin_mod.toast_hidden'));
        } catch (err) {
            showToast(t('admin_mod.toast_hide_err'));
        } finally {
            setActionLoading(null);
        }
    };

    // ── Acción: Eliminar definitivamente (con ConfirmModal) ──
    const handleEliminar = (reporte) => {
        setConfirmModal({
            open: true,
            title: t('admin_mod.modal_del_title').replace('{type}', reporte.tipo === "post" ? t('admin_mod.post').toLowerCase() : t('admin_mod.comment').toLowerCase()),
            message: t('admin_mod.modal_del_msg'),
            contentPreview: reporte.contenido?.substring(0, 200) || "",
            confirmText: t('admin_mod.modal_confirm'),
            confirmColor: "red",
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, open: false }));
                const key = getKey(reporte);
                setActionLoading(key);

                try {
                    const endpoint = reporte.tipo === "post"
                        ? `/api/comunidad/post/${reporte.target_id}`
                        : `/api/comunidad/comentario/${reporte.target_id}`;

                    const res = await apiFetch(endpoint, { method: "DELETE" });
                    if (!res.ok) throw new Error("Error al eliminar");

                    // Limpiar reportes asociados
                    await apiFetch(
                        `/api/comunidad/reportes/${reporte.tipo}/${reporte.target_id}`,
                        { method: "DELETE" }
                    );

                    // Remover de la vista
                    setReportes(prev => prev.filter(r => getKey(r) !== key));
                    showToast(t('admin_mod.toast_deleted'));
                } catch (err) {
                    showToast(t('admin_mod.toast_del_err'));
                } finally {
                    setActionLoading(null);
                }
            },
        });
    };

    // ── Acción: Ignorar / Falsa alarma ──
    const handleIgnorar = async (reporte) => {
        const key = getKey(reporte);
        setActionLoading(key);

        try {
            const res = await apiFetch(
                `/api/comunidad/reportes/${reporte.tipo}/${reporte.target_id}`,
                { method: "DELETE" }
            );

            if (!res.ok) throw new Error("Error al limpiar reportes");

            setReportes(prev => prev.filter(r => getKey(r) !== key));
            showToast(t('admin_mod.toast_dismissed'));
        } catch (err) {
            showToast(t('admin_mod.toast_dis_err'));
        } finally {
            setActionLoading(null);
        }
    };

    // ══════════════════════════════════════
    //  RBAC: Acceso Denegado
    // ══════════════════════════════════════

    if (!isAdmin) {
        return (
            <div className="moderacion-denied">
                <ShieldAlert size={64} className="denied-icon" />
                <h2>{t('admin_mod.denied_title')}</h2>
                <p>{t('admin_mod.denied_desc')}</p>
                <button className="moderacion-back-btn-full" onClick={() => navigate("/comunidad")}>
                    <ArrowLeft size={18} /> {t('admin_mod.back_community')}
                </button>
            </div>
        );
    }

    // ══════════════════════════════════════
    //  RENDER
    // ══════════════════════════════════════

    return (
        <div className="moderacion-view">
            <header className="moderacion-header">
                <div className="moderacion-header__left">
                    <button className="moderacion-back-btn" onClick={() => navigate("/comunidad")}>
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="moderacion-title">
                            <ShieldAlert size={28} className="title-icon" />
                            {t('admin_mod.title')}
                        </h1>
                        <p className="moderacion-subtitle">
                            {t('admin_mod.subtitle')}
                        </p>
                    </div>
                </div>
                <div className="moderacion-stats">
                    <div className="stat-badge">
                        <AlertOctagon size={16} />
                        <span>{reportes.length === 1 ? t('admin_mod.reported_content').replace('{count}', 1) : t('admin_mod.reported_content_plural').replace('{count}', reportes.length)}</span>
                    </div>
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
            </header>

            <main className="moderacion-content">
                {loading ? (
                    <div className="moderacion-loading">
                        <Loader2 size={40} className="animate-spin" />
                        <p>{t('admin_mod.analyzing')}</p>
                    </div>
                ) : reportes.length === 0 ? (
                    <div className="moderacion-empty">
                        <CheckCircle size={64} className="empty-icon" />
                        <h2>{t('admin_mod.all_good')}</h2>
                        <p>{t('admin_mod.no_pending')}</p>
                    </div>
                ) : (
                    <div className="reportes-grid">
                        {reportes.map((reporte) => {
                            const key = getKey(reporte);
                            const isLoading = actionLoading === key;

                            return (
                                <div key={key} className="reporte-card">
                                    {/* Header */}
                                    <div className="reporte-card__header">
                                        <div className="reporte-badges">
                                            <span className="reporte-badge-count">
                                                <AlertOctagon size={14} />
                                                🚨 {reporte.total_reportes} {reporte.total_reportes === 1 ? t('admin_mod.report') : t('admin_mod.reports')}
                                            </span>
                                            <span className="reporte-badge-tipo">
                                                {reporte.tipo === "post" ? <FileText size={12} /> : <MessageSquare size={12} />}
                                                {reporte.tipo === "post" ? t('admin_mod.post') : t('admin_mod.comment')}
                                            </span>
                                            {reporte.estado === "oculto" && (
                                                <span className="reporte-badge-oculto">{t('admin_mod.hidden')}</span>
                                            )}
                                        </div>
                                        <span className="reporte-date">
                                            {new Date(reporte.ultimo_reporte).toLocaleDateString("es-CO", {
                                                day: "numeric", month: "short",
                                            })}
                                        </span>
                                    </div>

                                    {/* Author */}
                                    <div className="reporte-author">
                                        <strong>{t('admin_mod.author')}</strong> {reporte.autor}
                                    </div>

                                    {/* Content Preview */}
                                    <div className="reporte-content-preview">
                                        {reporte.contenido?.substring(0, 300)}
                                        {reporte.contenido?.length > 300 ? "..." : ""}
                                    </div>

                                    {/* Motivos Breakdown */}
                                    <div className="reporte-motivos">
                                        <strong>{t('admin_mod.breakdown')}</strong>
                                        <div className="motivos-tags">
                                            {Object.entries(reporte.motivos).map(([motivo, count]) => (
                                                <span key={motivo} className="motivo-tag">
                                                    {motivo}: <strong>{count}</strong>
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="reporte-actions">
                                        <button
                                            className="action-btn action-btn--hide"
                                            onClick={() => handleOcultar(reporte)}
                                            disabled={isLoading || reporte.estado === "oculto"}
                                        >
                                            <EyeOff size={16} />
                                            {reporte.estado === "oculto" ? t('admin_mod.already_hidden') : t('admin_mod.hide_btn')}
                                        </button>
                                        <button
                                            className="action-btn action-btn--delete"
                                            onClick={() => handleEliminar(reporte)}
                                            disabled={isLoading}
                                        >
                                            <Trash2 size={16} /> {t('admin_mod.delete_btn')}
                                        </button>
                                        <button
                                            className="action-btn action-btn--dismiss"
                                            onClick={() => handleIgnorar(reporte)}
                                            disabled={isLoading}
                                        >
                                            <ShieldCheck size={16} /> {t('admin_mod.dismiss_btn')}
                                        </button>
                                    </div>

                                    {/* Loading Overlay */}
                                    {isLoading && (
                                        <div className="reporte-card-overlay">
                                            <Loader2 size={24} className="animate-spin" />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>

            {/* Toast */}
            {toast && <div className="moderacion-toast">{toast}</div>}

            {/* ConfirmModal */}
            <ConfirmModal
                isOpen={confirmModal.open}
                title={confirmModal.title}
                message={confirmModal.message}
                contentPreview={confirmModal.contentPreview}
                confirmText={confirmModal.confirmText}
                confirmColor={confirmModal.confirmColor}
                onConfirm={confirmModal.onConfirm}
                onCancel={() => setConfirmModal(prev => ({ ...prev, open: false }))}
            />
        </div>
    );
}
