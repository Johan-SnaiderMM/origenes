// ============================================================
// 🧵 HiloComentarios.jsx — Comentarios anidados con RBAC
// Pivot likes, moderación admin, ConfirmModal premium
// Límite anidación: máx 1 subnivel
// ============================================================
import { useState, useEffect, useRef, useCallback } from "react";
import {
    MessageCircle, Heart, Reply, Send, ChevronDown, ChevronUp,
    Loader2, ImagePlus, X, Eye, EyeOff, Trash2, Flag, Pencil, Check,
} from "lucide-react";
import ConfirmModal from "./ConfirmModal";
import { apiFetch } from "../utils/api";
import { useLanguage } from "../context/LanguageContext";
import { isGuest } from "../utils/session";

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "djzrwc0hn";
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || "origenes_sugerencias";
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

async function uploadToCloudinary(file) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", UPLOAD_PRESET);
    const res = await fetch(CLOUDINARY_URL, { method: "POST", body: fd });
    if (!res.ok) throw new Error("Cloudinary upload failed");
    return (await res.json()).secure_url;
}

// ── Componente de un solo comentario ──
function Comentario({
    comment, postAutor, allComments, depth, onReply, onLikeComment,
    formatDate, userName, onImageClick, userEmail, isAdmin,
    onToggleEstado, onDeleteComment, onReportComment, onEditComment,
    t, lang,
}) {
    const [showReplyForm, setShowReplyForm] = useState(false);
    const [replyText, setReplyText] = useState("");
    const [replyImage, setReplyImage] = useState(null);
    const [replyImagePreview, setReplyImagePreview] = useState(null);
    const [collapsed, setCollapsed] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState(comment.texto_comentario);
    const [editSaving, setEditSaving] = useState(false);
    const replyFileRef = useRef(null);

    const children = allComments.filter(c => c.parent_id === comment.id);
    const isOP = comment.autor !== "Anónimo" && comment.autor === postAutor;
    const canReply = depth < 1 && !isGuest();
    // El usuario es el autor si su email coincide con el email del comentario
    const isOwnComment = userEmail && comment.user_email && comment.user_email.toLowerCase() === userEmail.toLowerCase();

    const handleSaveEdit = async () => {
        if (!editText.trim() || editSaving) return;
        setEditSaving(true);
        try {
            await onEditComment(comment.id, editText.trim());
            setIsEditing(false);
        } catch (err) {
            console.error("[Comentario] Error editando:", err);
        } finally {
            setEditSaving(false);
        }
    };

    const handleReplyImageSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setReplyImage(file);
        const reader = new FileReader();
        reader.onload = (ev) => setReplyImagePreview(ev.target.result);
        reader.readAsDataURL(file);
    };
    const clearReplyImage = () => { setReplyImage(null); setReplyImagePreview(null); if (replyFileRef.current) replyFileRef.current.value = ""; };

    const handleSubmitReply = async (e) => {
        e.preventDefault();
        if (!replyText.trim()) return;
        await onReply(replyText.trim(), comment.id, replyImage);
        setReplyText(""); clearReplyImage(); setShowReplyForm(false);
    };

    return (
        <div className={`hilo-comentario ${depth > 0 ? "hilo-comentario--nested" : ""} ${comment.estado === "oculto" ? "hilo-comentario--oculto" : ""}`} style={{ "--depth": depth }}>
            {depth > 0 && <div className="hilo-connector" />}
            <div className="hilo-comentario__body">
                <div className="hilo-comentario__header">
                    <div className="hilo-comentario__author-row">
                        <span className="hilo-comentario__avatar">{comment.autor.charAt(0).toUpperCase()}</span>
                        <span className="hilo-comentario__author">{comment.autor}</span>
                        {isOP && <span className="hilo-op-badge" title={t('comments.op_badge')}>✍️ {t('comments.op_badge')}</span>}
                    </div>
                    <span className="hilo-comentario__date">{formatDate(comment.fecha_creacion)}</span>
                </div>

                {comment.estado === "oculto" && (
                    <div className="comunidad-badge-oculto" style={{ marginBottom: "0.3rem", fontSize: "0.72rem" }}>{t('comunidad.hidden_badge')}</div>
                )}

                {isEditing ? (
                    <div className="hilo-edit-form">
                        <textarea
                            className="hilo-root-form__input"
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            maxLength={20000}
                            rows={3}
                            autoFocus
                        />
                        <div className="hilo-edit-form__actions">
                            <button
                                className="hilo-action-btn hilo-action-btn--save"
                                onClick={handleSaveEdit}
                                disabled={!editText.trim() || editSaving}
                                title={t('comments.save')}
                            >
                                {editSaving ? <Loader2 size={13} className="hilo-spinner-icon" /> : <Check size={13} />}
                                <span>{t('comments.save')}</span>
                            </button>
                            <button
                                className="hilo-action-btn"
                                onClick={() => { setIsEditing(false); setEditText(comment.texto_comentario); }}
                                title={t('confirm.cancel_btn')}
                            >
                                <X size={13} /><span>{t('confirm.cancel_btn')}</span>
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        <p className="hilo-comentario__text">{comment.texto_comentario}</p>
                        {comment.fecha_editado && (
                            <span className="hilo-editado-badge" title={`${t('comments.edited_tag')}: ${new Date(comment.fecha_editado).toLocaleString(lang === 'en' ? 'en-US' : 'es-CO')}`}>{t('comments.edited_tag')}</span>
                        )}
                    </>
                )}

                {comment.imagen_url && (
                    <img src={comment.imagen_url} alt={`Imagen de ${comment.autor}`}
                        className="hilo-comentario__image" onClick={() => onImageClick?.(comment.imagen_url)} loading="lazy" />
                )}

                <div className="hilo-comentario__actions">
                    <button
                        className={`hilo-action-btn ${comment.user_has_liked ? "hilo-action-btn--liked" : ""}`}
                        onClick={() => onLikeComment(comment.id, comment.user_has_liked)}
                        disabled={!userEmail}
                        title={!userEmail ? t('comunidad.toast_like_login') : ""}
                        aria-label="Like comentario"
                    >
                        <Heart size={14} fill={comment.user_has_liked ? "#ef4444" : "none"} color={comment.user_has_liked ? "#ef4444" : "currentColor"} />
                        <span>{comment.likes}</span>
                    </button>

                    {canReply && (
                        <button className="hilo-action-btn" onClick={() => setShowReplyForm(!showReplyForm)} aria-label={t('comments.reply')}>
                            <Reply size={14} /><span>{t('comments.reply')}</span>
                        </button>
                    )}

                    {children.length > 0 && (
                        <button className="hilo-action-btn" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? t('comments.show_replies', { count: children.length }) : t('comments.hide_replies')}>
                            {collapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                            <span>{collapsed ? t('comments.show_replies', { count: children.length }) : t('comments.hide_replies')}</span>
                        </button>
                    )}

                    {/* 🛡️ Controles de admin */}
                    {isAdmin && (
                        <>
                            <button className="hilo-action-btn hilo-action-btn--admin"
                                onClick={() => onToggleEstado(comment.id, comment.estado)}
                                title={comment.estado === "oculto" ? t('comunidad.btn_show') : t('comunidad.btn_hide')}>
                                {comment.estado === "oculto" ? <Eye size={13} /> : <EyeOff size={13} />}
                            </button>
                            <button className="hilo-action-btn hilo-action-btn--admin-delete"
                                onClick={() => onDeleteComment(comment.id)}
                                title={t('comunidad.confirm_delete_btn')}>
                                <Trash2 size={13} />
                            </button>
                        </>
                    )}

                    {/* ✏️ Editar / 🗑️ Eliminar comentarios propios (no admin) */}
                    {isOwnComment && !isAdmin && !isEditing && (
                        <>
                            <button
                                className="hilo-action-btn hilo-action-btn--own-edit"
                                onClick={() => { setIsEditing(true); setEditText(comment.texto_comentario); }}
                                title={t('comments.edit')}
                            >
                                <Pencil size={13} />
                            </button>
                            <button
                                className="hilo-action-btn hilo-action-btn--own-delete"
                                onClick={() => onDeleteComment(comment.id)}
                                title={t('comments.delete')}
                            >
                                <Trash2 size={13} />
                            </button>
                        </>
                    )}

                    {/* 🚩 Reportar comentario (solo si no es propio y no es admin) */}
                    {userEmail && !isAdmin && !isOwnComment && (
                        <button className="hilo-action-btn hilo-action-btn--report"
                            onClick={() => onReportComment?.(comment.id)}
                            title={t('comments.report')}
                            style={{ color: "#94a3b8" }}
                            onMouseEnter={(e) => e.currentTarget.style.color = "#ef4444"}
                            onMouseLeave={(e) => e.currentTarget.style.color = "#94a3b8"}
                        >
                            <Flag size={13} />
                        </button>
                    )}
                </div>

                {showReplyForm && (
                    <form className="hilo-reply-form" onSubmit={handleSubmitReply}>
                        <div className="hilo-reply-form__row">
                            <textarea className="hilo-reply-form__input" placeholder={`${t('comments.reply')} ${comment.autor}...`}
                                value={replyText} onChange={(e) => setReplyText(e.target.value)} maxLength={20000} rows={2} autoFocus />
                            <div className="hilo-reply-form__actions">
                                <input ref={replyFileRef} type="file" accept="image/*" onChange={handleReplyImageSelect} style={{ display: "none" }} />
                                <button type="button" className="hilo-reply-form__img-btn" onClick={() => replyFileRef.current?.click()} aria-label={t('comunidad.form_add_image')} title={t('comunidad.form_add_image')}>
                                    <ImagePlus size={16} />
                                </button>
                                <button type="submit" className="hilo-reply-form__send" disabled={!replyText.trim()} aria-label={t('comments.send')}>
                                    <Send size={14} />
                                </button>
                            </div>
                        </div>
                        {replyImagePreview && (
                            <div className="hilo-reply-form__preview-wrap">
                                <img src={replyImagePreview} alt="Vista previa" className="hilo-reply-form__preview" />
                                <button type="button" className="hilo-reply-form__preview-remove" onClick={clearReplyImage} aria-label="Quitar imagen"><X size={14} /></button>
                            </div>
                        )}
                    </form>
                )}
            </div>

            {!collapsed && children.map(child => (
                <Comentario key={child.id} comment={child} postAutor={postAutor} allComments={allComments}
                    depth={depth + 1} onReply={onReply} onLikeComment={onLikeComment}
                    formatDate={formatDate} userName={userName} onImageClick={onImageClick}
                    userEmail={userEmail} isAdmin={isAdmin} onToggleEstado={onToggleEstado}
                    onDeleteComment={onDeleteComment} onReportComment={onReportComment}
                    onEditComment={onEditComment} t={t} lang={lang} />
            ))}
        </div>
    );
}

// ── Componente principal ──
export default function HiloComentarios({ post, formatDate, onImageClick, userEmail, isAdmin, onReportComment }) {
    const { t, lang } = useLanguage();
    const [isOpen, setIsOpen] = useState(false);
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [newCommentText, setNewCommentText] = useState("");
    const [newCommentImage, setNewCommentImage] = useState(null);
    const [newCommentImagePreview, setNewCommentImagePreview] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const rootFileRef = useRef(null);
    const userName = localStorage.getItem("userName") || "";

    // ── Modal state ──
    const [modal, setModal] = useState({ isOpen: false, title: "", message: "", contentPreview: "", confirmText: "", confirmColor: "red", onConfirm: null });
    const openModal = (opts) => setModal({ isOpen: true, ...opts });
    const closeModal = () => setModal(prev => ({ ...prev, isOpen: false, onConfirm: null }));

    const fetchComments = useCallback(async () => {
        setLoading(true);
        try {
            let url = `/api/comunidad/${post.id}/comentarios`;
            const res = await apiFetch(url);
            if (!res.ok) throw new Error("fetch failed");
            setComments(await res.json());
        } catch (err) { console.error("[HiloComentarios] Error:", err); }
        finally { setLoading(false); }
    }, [post.id]);

    useEffect(() => { if (isOpen) fetchComments(); }, [isOpen, fetchComments]);

    const handleRootImageSelect = (e) => {
        const file = e.target.files?.[0]; if (!file) return;
        setNewCommentImage(file);
        const reader = new FileReader();
        reader.onload = (ev) => setNewCommentImagePreview(ev.target.result);
        reader.readAsDataURL(file);
    };
    const clearRootImage = () => { setNewCommentImage(null); setNewCommentImagePreview(null); if (rootFileRef.current) rootFileRef.current.value = ""; };

    const handleCreateComment = async (text, parentId = null, imageFile = null) => {
        if (!text.trim() || submitting) return;
        setSubmitting(true);
        try {
            let imagen_url = null;
            if (imageFile) imagen_url = await uploadToCloudinary(imageFile);
            const res = await apiFetch(`/api/comunidad/${post.id}/comentarios`, {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ autor: userName.trim() || "Anónimo", texto_comentario: text.trim(), parent_id: parentId, imagen_url }),
            });
            if (!res.ok) throw new Error("create failed");
            const newComment = await res.json();
            setComments(prev => [...prev, newComment]);
            setNewCommentText(""); clearRootImage();
        } catch (err) { console.error("[HiloComentarios] Error creando comentario:", err); }
        finally { setSubmitting(false); }
    };

    // Like toggle
    const handleLikeComment = async (commentId, wasLiked) => {
        if (!userEmail) return;
        setComments(prev => prev.map(c => c.id === commentId ? { ...c, likes: c.likes + (wasLiked ? -1 : 1), user_has_liked: !wasLiked } : c));
        try {
            const res = await apiFetch(`/api/comunidad/comentarios/${commentId}/like`, {
                method: "PATCH", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({}),
            });
            if (!res.ok) throw new Error("like failed");
            const data = await res.json();
            setComments(prev => prev.map(c => c.id === commentId ? { ...c, likes: data.likes, user_has_liked: data.user_has_liked } : c));
        } catch (err) {
            setComments(prev => prev.map(c => c.id === commentId ? { ...c, likes: c.likes + (wasLiked ? 1 : -1), user_has_liked: wasLiked } : c));
            console.error("[HiloComentarios] Error en like:", err);
        }
    };

    // Moderación: toggle estado via ConfirmModal
    const handleToggleCommentEstado = (commentId, currentEstado) => {
        const nuevoEstado = currentEstado === "oculto" ? "visible" : "oculto";
        const comment = comments.find(c => c.id === commentId);
        openModal({
            title: nuevoEstado === "oculto" ? t('comunidad.confirm_hide_title') : t('comunidad.confirm_show_title'),
            message: nuevoEstado === "oculto"
                ? t('comunidad.confirm_hide_msg')
                : t('comunidad.confirm_show_msg'),
            contentPreview: comment?.texto_comentario || "",
            confirmText: nuevoEstado === "oculto" ? "Sí, ocultar" : "Sí, mostrar",
            confirmColor: nuevoEstado === "oculto" ? "amber" : "green",
            onConfirm: async () => {
                closeModal();
                try {
                    const res = await apiFetch(`/api/comunidad/comentario/${commentId}/estado`, {
                        method: "PATCH", headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ estado: nuevoEstado }),
                    });
                    if (!res.ok) throw new Error("estado failed");
                    setComments(prev => prev.map(c => c.id === commentId ? { ...c, estado: nuevoEstado } : c));
                } catch (err) { console.error("[HiloComentarios] Error cambiando estado:", err); }
            },
        });
    };

    // Moderación: eliminar via ConfirmModal
    const handleDeleteComment = (commentId) => {
        const comment = comments.find(c => c.id === commentId);
        openModal({
            title: t('comments.confirm_delete_title'),
            message: t('comments.confirm_delete_msg'),
            contentPreview: comment?.texto_comentario || "",
            confirmText: t('comunidad.confirm_delete_btn'),
            confirmColor: "red",
            onConfirm: async () => {
                closeModal();
                try {
                    const res = await apiFetch(`/api/comunidad/comentario/${commentId}`, { method: "DELETE" });
                    if (!res.ok) {
                        const err = await res.json().catch(() => ({}));
                        throw new Error(err.error || "delete failed");
                    }
                    setComments(prev => prev.filter(c => c.id !== commentId && c.parent_id !== commentId));
                } catch (err) { console.error("[HiloComentarios] Error eliminando comentario:", err); }
            },
        });
    };

    // Editar comentario propio
    const handleEditComment = async (commentId, newText) => {
        try {
            const res = await apiFetch(`/api/comunidad/comentario/${commentId}/texto`, {
                method: "PATCH", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ texto_comentario: newText }),
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.error || "edit failed");
            }
            const data = await res.json();
            setComments(prev => prev.map(c =>
                c.id === commentId
                    ? { ...c, texto_comentario: data.texto_comentario, fecha_editado: data.fecha_editado }
                    : c
            ));
        } catch (err) {
            console.error("[HiloComentarios] Error editando comentario:", err);
            throw err; // re-throw so the child can handle the saving state
        }
    };

    const rootComments = comments.filter(c => c.parent_id === null);
    const totalComments = comments.length;

    return (
        <div className="hilo-container">
            <button className="hilo-toggle-btn" onClick={() => setIsOpen(!isOpen)} id={`hilo-toggle-${post.id}`}>
                <MessageCircle size={16} />
                <span>
                    {isOpen ? t('comments.hide_replies') : t('comments.show_replies', { count: '' })}
                    {totalComments > 0 || post.comment_count > 0 ? ` (${isOpen ? totalComments : post.comment_count || 0})` : ""}
                </span>
                {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            {isOpen && (
                <div className="hilo-panel">
                    {!isGuest() && (
                    <form className="hilo-root-form" onSubmit={(e) => { e.preventDefault(); handleCreateComment(newCommentText, null, newCommentImage); }}>
                        <div className="hilo-root-form__row">
                            <textarea className="hilo-root-form__input" placeholder={t('comments.placeholder')} value={newCommentText}
                                onChange={(e) => setNewCommentText(e.target.value)} maxLength={20000} rows={2} />
                            <div className="hilo-root-form__actions">
                                <input ref={rootFileRef} type="file" accept="image/*" onChange={handleRootImageSelect} style={{ display: "none" }} />
                                <button type="button" className="hilo-root-form__img-btn" onClick={() => rootFileRef.current?.click()} aria-label={t('comunidad.form_add_image')} title={t('comunidad.form_add_image')}>
                                    <ImagePlus size={18} />
                                </button>
                                <button type="submit" className="hilo-root-form__send" disabled={!newCommentText.trim() || submitting} aria-label={t('comments.send')}>
                                    {submitting ? <Loader2 size={16} className="hilo-spinner-icon" /> : <Send size={16} />}
                                </button>
                            </div>
                        </div>
                        {newCommentImagePreview && (
                            <div className="hilo-root-form__preview-wrap">
                                <img src={newCommentImagePreview} alt="Vista previa" className="hilo-root-form__preview" />
                                <button type="button" className="hilo-root-form__preview-remove" onClick={clearRootImage} aria-label="Quitar imagen"><X size={14} /></button>
                            </div>
                        )}
                    </form>
                    )}

                    {loading && <div className="hilo-loading"><Loader2 size={20} className="hilo-spinner-icon" /><span>{t('comments.loading')}</span></div>}
                    {!loading && comments.length === 0 && <p className="hilo-empty">{t('comments.empty')}</p>}

                    {!loading && rootComments.length > 0 && (
                        <div className="hilo-tree">
                            {rootComments.map(comment => (
                                <Comentario key={comment.id} comment={comment} postAutor={post.autor} allComments={comments}
                                    depth={0} onReply={handleCreateComment} onLikeComment={handleLikeComment}
                                    formatDate={formatDate} userName={userName} onImageClick={onImageClick}
                                    userEmail={userEmail} isAdmin={isAdmin}
                                    onToggleEstado={handleToggleCommentEstado} onDeleteComment={handleDeleteComment}
                                    onReportComment={onReportComment} onEditComment={handleEditComment}
                                    t={t} lang={lang} />
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Premium ConfirmModal for comment moderation */}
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
        </div>
    );
}
