// ============================================================
// 💬 Comunidad.jsx — Muro interactivo con RBAC y moderación
// Features: Cloudinary, pivot likes, admin tools, búsqueda,
//           Premium ConfirmModal (glassmorphism)
// ============================================================
import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
    Heart, ImagePlus, Send, Clock, Flame, X, MessageCircle,
    Search, Eye, EyeOff, Trash2, Shield, Flag, Pencil,
} from "lucide-react";
import Navbar from "../components/Navbar";
import HiloComentarios from "../components/HiloComentarios";
import ConfirmModal from "../components/ConfirmModal";
import ReportModal from "../components/ReportModal";
import { apiFetch } from "../utils/api";
import { useLanguage } from "../context/LanguageContext";
import { isGuest } from "../utils/session";
import "../styles/comunidad.css";

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "djzrwc0hn";
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || "origenes_sugerencias";
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

const ADMIN_EMAILS = [
    'admin1@example.com', 'admin2@example.com',
    'admin3@example.com', 'admin4@example.com',
    'admin5@example.com', 'admin6@example.com',
];

export default function Comunidad() {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);
    const debounceRef = useRef(null);
    const { t } = useLanguage();

    // ── Identidad del usuario (reactivo para detectar login sin recargar) ──
    const [userEmail, setUserEmail] = useState(() => localStorage.getItem("userEmail") || "");
    const [userName, setUserName] = useState(() => localStorage.getItem("userName") || "");
    const isAdminUser = ADMIN_EMAILS.includes(userEmail.toLowerCase().trim());

    useEffect(() => {
        const sync = () => {
            setUserEmail(localStorage.getItem("userEmail") || "");
            setUserName(localStorage.getItem("userName") || "");
        };
        window.addEventListener("storage", sync);
        const interval = setInterval(sync, 3000);
        return () => { window.removeEventListener("storage", sync); clearInterval(interval); };
    }, []);

    // ── Estado del feed ──
    const [posts, setPosts] = useState([]);
    const [sortMode, setSortMode] = useState("recent");
    const [loading, setLoading] = useState(true);

    // ── Estado del buscador ──
    const [searchQuery, setSearchQuery] = useState("");
    const [activeQuery, setActiveQuery] = useState("");

    // ── Estado del formulario ──
    const [autor, setAutor] = useState(() => localStorage.getItem("userName") || "");
    const [textoRelato, setTextoRelato] = useState("");
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    // ── UI auxiliar ──
    const [lightboxUrl, setLightboxUrl] = useState(null);
    const [toast, setToast] = useState(null);

    // ── Modal de confirmación ──
    const [modal, setModal] = useState({ isOpen: false, title: "", message: "", contentPreview: "", confirmText: "", confirmColor: "red", onConfirm: null });
    const openModal = (opts) => setModal({ isOpen: true, ...opts });
    const closeModal = () => setModal(prev => ({ ...prev, isOpen: false, onConfirm: null }));

    // ── Modal de reportes ──
    const [reportModal, setReportModal] = useState({ isOpen: false, tipo: "post", targetId: null });

    // ── Fetch posts ──
    const fetchPosts = useCallback(async (sort = sortMode, q = activeQuery) => {
        try {
            let url = `/api/comunidad?sort=${sort}`;
            if (q) url += `&q=${encodeURIComponent(q)}`;

            const res = await apiFetch(url);
            if (!res.ok) throw new Error("fetch failed");
            setPosts(await res.json());
        } catch (err) {
            console.error("[Comunidad] Error cargando posts:", err);
        } finally {
            setLoading(false);
        }
    }, [sortMode, activeQuery]);

    useEffect(() => {
        fetchPosts(sortMode, activeQuery);
    }, [sortMode, activeQuery]); // eslint-disable-line react-hooks/exhaustive-deps

    // ── Debounce de búsqueda ──
    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchQuery(value);
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => { setLoading(true); setActiveQuery(value.trim()); }, 400);
    };
    const handleSearchKeyDown = (e) => {
        if (e.key === "Enter") { if (debounceRef.current) clearTimeout(debounceRef.current); setLoading(true); setActiveQuery(searchQuery.trim()); }
    };
    const clearSearch = () => { setSearchQuery(""); setActiveQuery(""); setLoading(true); };

    // ── Cambiar filtro ──
    const handleSortChange = (newSort) => { if (newSort === sortMode) return; setLoading(true); setSortMode(newSort); };

    // ── Seleccionar imagen ──
    const handleImageSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setImageFile(file);
        const reader = new FileReader();
        reader.onload = (ev) => setImagePreview(ev.target.result);
        reader.readAsDataURL(file);
    };
    const clearImage = () => { setImageFile(null); setImagePreview(null); if (fileInputRef.current) fileInputRef.current.value = ""; };

    // ── Subir imagen a Cloudinary ──
    const uploadToCloudinary = async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", UPLOAD_PRESET);
        const res = await fetch(CLOUDINARY_URL, { method: "POST", body: formData });
        if (!res.ok) throw new Error("Cloudinary upload failed");
        return (await res.json()).secure_url;
    };

    // ── Enviar nuevo post ──
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!textoRelato.trim() || submitting) return;
        setSubmitting(true);
        try {
            let imagen_url = null;
            if (imageFile) imagen_url = await uploadToCloudinary(imageFile);
            const res = await apiFetch("/api/comunidad", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ autor: autor.trim() || "Anónimo", texto_relato: textoRelato.trim(), imagen_url }),
            });
            if (handle401(res)) return;
            if (!res.ok) throw new Error((await res.json()).error || "Error al publicar");
            const newPost = await res.json();
            setPosts((prev) => [newPost, ...prev]);
            setTextoRelato(""); clearImage();
            showToast(t("comunidad.toast_published"));
        } catch (err) {
            console.error("[Comunidad] Error publicando:", err);
            showToast(t("comunidad.toast_error"));
        } finally { setSubmitting(false); }
    };

    // ── Like (Toggle — vinculado a cuenta) ──
    const handleLike = async (postId) => {
        if (!userEmail) { showToast(t("comunidad.toast_like_login")); return; }
        const post = posts.find(p => p.id === postId);
        const wasLiked = post?.user_has_liked;
        setPosts(prev => prev.map(p => p.id === postId ? { ...p, likes: p.likes + (wasLiked ? -1 : 1), user_has_liked: !wasLiked } : p));
        try {
            const res = await apiFetch(`/api/comunidad/${postId}/like`, {
                method: "PATCH", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({}),
            });
            if (handle401(res)) return;
            if (!res.ok) throw new Error("like failed");
            const data = await res.json();
            setPosts(prev => prev.map(p => p.id === postId ? { ...p, likes: data.likes, user_has_liked: data.user_has_liked } : p));
        } catch (err) {
            setPosts(prev => prev.map(p => p.id === postId ? { ...p, likes: p.likes + (wasLiked ? 1 : -1), user_has_liked: wasLiked } : p));
            console.error("[Comunidad] Error en like:", err);
        }
    };

    // ── Moderación: Cambiar estado (via ConfirmModal) ──
    const handleToggleEstado = (postId, currentEstado) => {
        const nuevoEstado = currentEstado === "oculto" ? "visible" : "oculto";
        const post = posts.find(p => p.id === postId);
        openModal({
            title: nuevoEstado === "oculto" ? t("comunidad.confirm_hide_title") : t("comunidad.confirm_show_title"),
            message: nuevoEstado === "oculto"
                ? t("comunidad.confirm_hide_msg")
                : t("comunidad.confirm_show_msg"),
            contentPreview: post?.texto_relato || "",
            confirmText: nuevoEstado === "oculto" ? t("comunidad.confirm_hide_btn") : t("comunidad.confirm_show_btn"),
            confirmColor: nuevoEstado === "oculto" ? "amber" : "green",
            onConfirm: async () => {
                closeModal();
                try {
                    const res = await apiFetch(`/api/comunidad/post/${postId}/estado`, {
                        method: "PATCH", headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ estado: nuevoEstado }),
                    });
                    if (handle401(res)) return;
                    if (!res.ok) throw new Error("estado change failed");
                    setPosts(prev => prev.map(p => p.id === postId ? { ...p, estado: nuevoEstado } : p));
                    showToast(nuevoEstado === "oculto" ? "🚫 " + t("comunidad.btn_hide") : "✅ " + t("comunidad.btn_show"));
                } catch (err) { console.error(err); showToast("❌ Error al cambiar estado."); }
            },
        });
    };

    // ── Moderación: Eliminar post (via ConfirmModal) ──
    const handleDeletePost = (postId) => {
        const post = posts.find(p => p.id === postId);
        openModal({
            title: t("comunidad.confirm_delete_title"),
            message: t("comunidad.confirm_delete_msg"),
            contentPreview: post?.texto_relato || "",
            confirmText: t("comunidad.confirm_delete_btn"),
            confirmColor: "red",
            onConfirm: async () => {
                closeModal();
                try {
                    const res = await apiFetch(`/api/comunidad/post/${postId}`, { method: "DELETE" });
                    if (handle401(res)) return;
                    if (!res.ok) throw new Error("delete failed");
                    setPosts(prev => prev.filter(p => p.id !== postId));
                    showToast(t("comunidad.toast_deleted"));
                } catch (err) { console.error(err); showToast("❌ Error al eliminar."); }
            },
        });
    };

    // ── Editar propio relato ──
    const handleEditPost = async (postId, newText) => {
        try {
            const res = await apiFetch(`/api/comunidad/post/${postId}/texto`, {
                method: "PATCH", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ texto_relato: newText }),
            });
            if (handle401(res)) return;
            if (!res.ok) throw new Error("edit failed");
            const data = await res.json();
            setPosts(prev => prev.map(p => p.id === postId ? { ...p, texto_relato: data.texto_relato, fecha_editado: data.fecha_editado } : p));
            showToast(t("comunidad.toast_edited"));
        } catch (err) { console.error(err); showToast(t("comunidad.toast_edit_error")); throw err; }
    };

    // ── Toast helper ──
    const showToast = (message) => { setToast(message); setTimeout(() => setToast(null), 3000); };

    // ── 401 handler: sesión expirada → redirigir a login ──
    const handle401 = (res) => {
        if (res.status === 401 || res.status === 403) {
            localStorage.removeItem("authToken");
            navigate("/login");
            return true;
        }
        return false;
    };

    // ── Formatear fecha ──
    const formatDate = (dateStr) => {
        try {
            const locale = t('comunidad.locale') || 'es-CO';
            return new Date(dateStr).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
        } catch { return dateStr; }
    };

    return (
        <div className="comunidad-view">
            <Navbar onBack={() => navigate("/")} backLabel={t("comunidad.back")} />

            <div className="comunidad-container">
                {/* Header */}
                <header className="comunidad-header">
                    <h1 className="comunidad-header__title">{t("comunidad.header_title")}</h1>
                    <p className="comunidad-header__subtitle">
                        {t("comunidad.header_subtitle")}
                    </p>
                    {isAdminUser && (
                        <div className="comunidad-admin-badge">
                            <Shield size={14} /> {t("comunidad.admin_badge")}
                        </div>
                    )}
                    {isAdminUser && (
                        <div style={{ display: "flex", gap: "1rem", marginTop: "0.75rem", justifyContent: "center" }}>
                            <button
                                className="comunidad-moderacion-btn"
                                onClick={() => navigate("/moderacion")}
                                style={{
                                    display: "inline-flex", alignItems: "center", gap: "0.4rem",
                                    background: "linear-gradient(135deg, #f59e0b, #d97706)",
                                    color: "white", border: "none", padding: "0.5rem 1rem",
                                    borderRadius: "2rem", fontWeight: 700, fontSize: "0.82rem",
                                    cursor: "pointer",
                                    boxShadow: "0 2px 12px rgba(245,158,11,0.3)",
                                    transition: "all 0.2s ease",
                                }}
                                onMouseEnter={(e) => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 4px 16px rgba(245,158,11,0.45)"; }}
                                onMouseLeave={(e) => { e.target.style.transform = "none"; e.target.style.boxShadow = "0 2px 12px rgba(245,158,11,0.3)"; }}
                            >
                                🛡️ {t("comunidad.btn_moderation")}
                            </button>
                            <button
                                className="comunidad-metrics-btn"
                                onClick={() => navigate("/admin/metrics")}
                                style={{
                                    display: "inline-flex", alignItems: "center", gap: "0.4rem",
                                    background: "linear-gradient(135deg, #10b981, #059669)",
                                    color: "white", border: "none", padding: "0.5rem 1rem",
                                    borderRadius: "2rem", fontWeight: 700, fontSize: "0.82rem",
                                    cursor: "pointer",
                                    boxShadow: "0 2px 12px rgba(16,185,129,0.3)",
                                    transition: "all 0.2s ease",
                                }}
                                onMouseEnter={(e) => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 4px 16px rgba(16,185,129,0.45)"; }}
                                onMouseLeave={(e) => { e.target.style.transform = "none"; e.target.style.boxShadow = "0 2px 12px rgba(16,185,129,0.3)"; }}
                            >
                                📊 {t("comunidad.btn_metrics")}
                            </button>
                        </div>
                    )}
                </header>

                {/* Motor de Búsqueda */}
                <div className="comunidad-search" id="comunidad-search">
                    <div className="comunidad-search__wrapper">
                        <Search size={18} className="comunidad-search__icon" />
                        <input
                            type="search" className="comunidad-search__input"
                            placeholder={t("comunidad.search_placeholder")}
                            value={searchQuery} onChange={handleSearchChange}
                            onKeyDown={handleSearchKeyDown} id="comunidad-search-input"
                        />
                        {searchQuery && (
                            <button className="comunidad-search__clear" onClick={clearSearch} aria-label={t("comunidad.search_clear")}>
                                <X size={16} />
                            </button>
                        )}
                    </div>
                    {activeQuery && (
                        <p className="comunidad-search__status">
                            {t("comunidad.search_results").replace("{query}", activeQuery)}
                            {!loading && ` — ${posts.length} ${t("comunidad.search_found")}`}
                        </p>
                    )}
                </div>

                {/* Formulario (los invitados solo leen) */}
                {isGuest() ? (
                    <div className="comunidad-guest">
                        <p>{t("comunidad.guest_note")}</p>
                        <button type="button" onClick={() => navigate("/login")}>{t("comunidad.guest_cta")}</button>
                    </div>
                ) : (
                <form className="comunidad-form" onSubmit={handleSubmit}>
                    <div className="comunidad-form__field">
                        <label className="comunidad-form__label" htmlFor="comunidad-autor">{t("comunidad.form_name_placeholder")}</label>
                        <input id="comunidad-autor" type="text" className="comunidad-form__input" placeholder="Anónimo"
                            value={autor} onChange={(e) => setAutor(e.target.value)} maxLength={60} />
                    </div>
                    <div className="comunidad-form__field">
                        <label className="comunidad-form__label" htmlFor="comunidad-relato">{t("comunidad.form_text_label")}</label>
                        <textarea id="comunidad-relato" className="comunidad-form__input comunidad-form__textarea"
                            placeholder={t("comunidad.form_text_placeholder")}
                            value={textoRelato} onChange={(e) => setTextoRelato(e.target.value)}
                            required maxLength={55555} />
                    </div>
                    <div className="comunidad-form__field">
                        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageSelect}
                            style={{ display: "none" }} id="comunidad-file-input" />
                        <div className={`comunidad-form__upload-zone ${imageFile ? "comunidad-form__upload-zone--active" : ""}`}
                            onClick={() => fileInputRef.current?.click()} role="button" tabIndex={0}
                            onKeyDown={(e) => e.key === "Enter" && fileInputRef.current?.click()}>
                            <ImagePlus size={20} />
                            {imageFile ? imageFile.name : t("comunidad.form_image")}
                            {imageFile && (
                                <button type="button"
                                    onClick={(e) => { e.stopPropagation(); clearImage(); }}
                                    style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "#ef4444" }}
                                    aria-label="Quitar imagen"><X size={16} /></button>
                            )}
                        </div>
                        {imagePreview && <img src={imagePreview} alt="Vista previa" className="comunidad-form__preview" />}
                    </div>
                    <button type="submit" className="comunidad-form__submit" disabled={!textoRelato.trim() || submitting} id="comunidad-submit-btn">
                        {submitting ? (<><span className="comunidad-spinner" /> {t("comunidad.loading")}</>) : (<><Send size={18} /> {t("comunidad.form_submit")}</>)}
                    </button>
                </form>
                )}

                {/* Filtros */}
                <div className="comunidad-filters">
                    <button className={`comunidad-filters__btn ${sortMode === "recent" ? "comunidad-filters__btn--active" : ""}`}
                        onClick={() => handleSortChange("recent")} id="filter-recent">
                        <Clock size={16} /> {t("comunidad.sort_recent")}
                    </button>
                    <button className={`comunidad-filters__btn ${sortMode === "relevance" ? "comunidad-filters__btn--active" : ""}`}
                        onClick={() => handleSortChange("relevance")} id="filter-relevance">
                        <Flame size={16} /> {t("comunidad.sort_relevant")}
                    </button>
                </div>

                {/* Feed */}
                {loading ? (
                    <div style={{ textAlign: "center", padding: "3rem" }}>
                        <span className="comunidad-spinner" style={{ width: 32, height: 32, borderColor: "rgba(27,94,32,0.2)", borderTopColor: "#1b5e20" }} />
                    </div>
                ) : posts.length === 0 ? (
                    <div className="comunidad-empty">
                        <div className="comunidad-empty__icon"><MessageCircle size={56} strokeWidth={1} /></div>
                        <p className="comunidad-empty__text">
                            {activeQuery ? `"${activeQuery}"` : t("comunidad.empty_state")}
                        </p>
                    </div>
                ) : (
                    <div className="comunidad-feed">
                        {posts.map((post) => {
                            const isOwnPost = userEmail && post.user_email &&
                                post.user_email.toLowerCase() === userEmail.toLowerCase();
                            return (
                            <article key={post.id} className={`comunidad-card ${post.estado === "oculto" ? "comunidad-card--oculto" : ""}`}>
                                <div className="comunidad-card__header">
                                    <span className="comunidad-card__author">🌿 {post.autor}</span>
                                    <span className="comunidad-card__date">{formatDate(post.fecha_creacion)}</span>
                                </div>

                                {post.estado === "oculto" && (
                                    <div className="comunidad-badge-oculto">{t("comunidad.hidden_badge")}</div>
                                )}

                                <p className="comunidad-card__text">{post.texto_relato}</p>

                                {post.imagen_url && (
                                    <img src={post.imagen_url} alt={`Imagen de ${post.autor}`}
                                        className="comunidad-card__image" onClick={() => setLightboxUrl(post.imagen_url)} loading="lazy" />
                                )}

                                <div className="comunidad-card__footer">
                                    <button
                                        className={`comunidad-like-btn ${post.user_has_liked ? "comunidad-like-btn--liked" : ""}`}
                                        onClick={() => handleLike(post.id)}
                                        disabled={!userEmail}
                                        title={!userEmail ? t("comunidad.like_login") : ""}
                                        aria-label={`Dar like a post de ${post.autor}`}
                                    >
                                        <Heart size={18} className="comunidad-like-btn__icon"
                                            fill={post.user_has_liked ? "#ef4444" : "none"}
                                            color={post.user_has_liked ? "#ef4444" : "currentColor"} />
                                        <span>{post.likes}</span>
                                    </button>

                                    {isAdminUser && (
                                        <div className="comunidad-admin-tools">
                                            <button className="comunidad-admin-btn comunidad-admin-btn--toggle"
                                                onClick={() => handleToggleEstado(post.id, post.estado)}
                                                title={post.estado === "oculto" ? t("comunidad.btn_show") : t("comunidad.btn_hide")}>
                                                {post.estado === "oculto" ? <Eye size={15} /> : <EyeOff size={15} />}
                                                {post.estado === "oculto" ? t("comunidad.btn_show") : t("comunidad.btn_hide")}
                                            </button>
                                            <button className="comunidad-admin-btn comunidad-admin-btn--delete"
                                                onClick={() => handleDeletePost(post.id)} title={t("comunidad.btn_delete")}>
                                                <Trash2 size={15} /> {t("comunidad.btn_delete")}
                                            </button>
                                        </div>
                                    )}

                                    {/* ✏️ Botones propios del autor (editar/eliminar su relato) */}
                                    {isOwnPost && !isAdminUser && (
                                        <div className="comunidad-admin-tools">
                                            <button className="comunidad-admin-btn" style={{ color: "#3b82f6", borderColor: "rgba(59,130,246,0.2)" }}
                                                onClick={() => {
                                                    const newText = window.prompt(t("comunidad.edit_prompt"), post.texto_relato);
                                                    if (newText && newText.trim() && newText.trim() !== post.texto_relato) handleEditPost(post.id, newText.trim());
                                                }}
                                                title={t("comunidad.btn_edit")}>
                                                <Pencil size={14} /> {t("comunidad.btn_edit")}
                                            </button>
                                            <button className="comunidad-admin-btn comunidad-admin-btn--delete"
                                                onClick={() => handleDeletePost(post.id)} title={t("comunidad.btn_delete")}>
                                                <Trash2 size={15} /> {t("comunidad.btn_delete")}
                                            </button>
                                        </div>
                                    )}

                                    {/* 🚩 Botón de Reporte (solo para usuarios no-admin no-autor logueados) */}
                                    {userEmail && !isAdminUser && !isOwnPost && (
                                        <button
                                            className="comunidad-report-btn"
                                            onClick={() => setReportModal({ isOpen: true, tipo: "post", targetId: post.id })}
                                            title={t("comunidad.btn_report")}
                                            style={{
                                                background: "none", border: "none", color: "#94a3b8",
                                                cursor: "pointer", padding: "4px 8px", borderRadius: "6px",
                                                fontSize: "0.8rem", display: "flex", alignItems: "center", gap: "4px",
                                                transition: "all 0.2s", marginLeft: "auto",
                                            }}
                                            onMouseEnter={(e) => { e.currentTarget.style.color = "#ef4444"; e.currentTarget.style.background = "rgba(239,68,68,0.08)"; }}
                                            onMouseLeave={(e) => { e.currentTarget.style.color = "#94a3b8"; e.currentTarget.style.background = "none"; }}
                                        >
                                            <Flag size={14} /> {t("comunidad.btn_report")}
                                        </button>
                                    )}
                                </div>

                                <HiloComentarios
                                    post={post} formatDate={formatDate}
                                    onImageClick={setLightboxUrl} userEmail={userEmail}
                                    userName={userName}
                                    isAdmin={isAdminUser}
                                    onReportComment={(commentId) => setReportModal({ isOpen: true, tipo: "comentario", targetId: commentId })}
                                />
                            </article>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Lightbox */}
            {lightboxUrl && (
                <div className="comunidad-lightbox" onClick={() => setLightboxUrl(null)} role="dialog" aria-label="Imagen ampliada">
                    <img src={lightboxUrl} alt="Imagen ampliada" className="comunidad-lightbox__img" />
                </div>
            )}

            {/* Toast */}
            {toast && <div className="comunidad-toast">{toast}</div>}

            {/* Premium ConfirmModal */}
            <ConfirmModal
                isOpen={modal.isOpen}
                title={modal.title}
                message={modal.message}
                contentPreview={modal.contentPreview}
                confirmText={modal.confirmText}
                confirmColor={modal.confirmColor}
                onConfirm={modal.onConfirm}
                onCancel={closeModal}
            />

            {/* ReportModal */}
            <ReportModal
                isOpen={reportModal.isOpen}
                onClose={() => setReportModal({ isOpen: false, tipo: "post", targetId: null })}
                tipo={reportModal.tipo}
                targetId={reportModal.targetId}
                userEmail={userEmail}
            />
        </div>
    );
}
