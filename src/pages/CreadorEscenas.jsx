// =====================================================
// 🏛️ CreadorEscenas.jsx — CMS de Momentos Históricos V2.1
// RBAC: Solo administradores pueden acceder.
// Features: Multi-escena (1-5), Cloudinary upload,
//           edición inline, eliminación con ConfirmModal.
// =====================================================
import { useState, useEffect } from "react";
import {
    Plus, Trash2, Shield, Upload, Image as ImageIcon,
    MapPin, FileText, Calendar, Loader, CheckCircle,
    AlertTriangle, ChevronDown, ChevronUp, Globe,
    Edit3, X, ArrowLeft
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import ConfirmModal from "../components/ConfirmModal";
import ThemeToggle from "../components/ThemeToggle";
import { useLanguage } from "../context/LanguageContext";
import { apiFetch } from "../utils/api";
import { useEsAdmin } from "../hooks/useEsAdmin";
import "../styles/creadorEscenas.css";

// ── Cloudinary Config (Unsigned Upload) ──
const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "djzrwc0hn";
const UPLOAD_PRESET = "origenes_escenas";

// ── Factoría de escena vacía ──
const crearEscenaVacia = () => ({
    id: Date.now() + Math.random(),
    nombre: "",
    narracion: "",
    file: null,
    preview: null,
    existingUrl: null,
});

export default function CreadorEscenas() {
    const navigate = useNavigate();
    const { t, lang, toggleLang } = useLanguage();
    const userEmail = (localStorage.getItem("userEmail") || "").toLowerCase().trim();
    const userName = localStorage.getItem("userName") || "";
    const { esAdmin, sesionVencida } = useEsAdmin();

    // ── State: Lista de momentos existentes ──
    const [momentos, setMomentos] = useState([]);
    const [loadingMomentos, setLoadingMomentos] = useState(true);
    const [expandedMomento, setExpandedMomento] = useState(null);

    // ── State: Formulario del momento ──
    const [titulo, setTitulo] = useState("");
    const [periodoInicio, setPeriodoInicio] = useState("");
    const [periodoFin, setPeriodoFin] = useState("");
    const [lat, setLat] = useState("");
    const [lng, setLng] = useState("");

    // ── State: Array dinámico de escenas (1-5) ──
    const [escenas, setEscenas] = useState([crearEscenaVacia()]);

    // ── State: UI ──
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [status, setStatus] = useState({ type: "", message: "" });
    const [editingId, setEditingId] = useState(null);

    // ── State: ConfirmModal para eliminar ──
    const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null, titulo: "" });

    // ── RBAC Guard ──
    useEffect(() => {
        if (!sesionVencida) return;
        localStorage.removeItem("authToken");
        navigate("/login");
    }, [sesionVencida, navigate]);

    useEffect(() => {
        if (!esAdmin) return;
        const token = localStorage.getItem("authToken");
        if (!token) { navigate("/login"); return; }
        cargarMomentos();
    }, [esAdmin]);

    // ══════════════════════════════════════
    //  API CALLS
    // ══════════════════════════════════════

    const cargarMomentos = async () => {
        try {
            setLoadingMomentos(true);
            const res = await apiFetch("/api/momentos");
            if (res.status === 401 || res.status === 403) {
                localStorage.removeItem("authToken");
                navigate("/login");
                return;
            }
            if (res.ok) {
                const data = await res.json();
                // La API puede devolver un array directo o { momentos: [...] }
                setMomentos(Array.isArray(data) ? data : (data.momentos || []));
            }
        } catch (err) {
            console.error("[CreadorEscenas] Error cargando momentos:", err);
        } finally {
            setLoadingMomentos(false);
        }
    };

    const uploadToCloudinary = (file) => {
        return new Promise((resolve, reject) => {
            const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
            const formData = new FormData();
            formData.append("file", file);
            formData.append("upload_preset", UPLOAD_PRESET);

            const xhr = new XMLHttpRequest();
            xhr.open("POST", url, true);

            xhr.upload.onprogress = (e) => {
                if (e.lengthComputable) {
                    setUploadProgress((e.loaded / e.total) * 100);
                }
            };

            xhr.onload = () => {
                if (xhr.status === 200) {
                    resolve(JSON.parse(xhr.responseText).secure_url);
                } else {
                    reject(new Error("Error al subir a Cloudinary"));
                }
            };

            xhr.onerror = () => reject(new Error("Error de red durante la subida"));
            xhr.send(formData);
        });
    };

    // ══════════════════════════════════════
    //  ESCENA ARRAY HANDLERS
    // ══════════════════════════════════════

    const handleAddEscena = () => {
        if (escenas.length >= 5) {
            setStatus({ type: "error", message: t('cms.toast_max_scenes') });
            return;
        }
        setEscenas([...escenas, crearEscenaVacia()]);
    };

    const handleRemoveEscena = (idToRemove) => {
        if (escenas.length === 1) {
            setStatus({ type: "error", message: t('cms.toast_min_scenes') });
            return;
        }
        setEscenas(escenas.filter(e => e.id !== idToRemove));
    };

    const handleEscenaChange = (id, field, value) => {
        setEscenas(prev => prev.map(e => (e.id === id ? { ...e, [field]: value } : e)));
    };

    const handleImageChange = (id, e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 20 * 1024 * 1024) {
            setStatus({ type: "error", message: t('cms.toast_img_size') });
            return;
        }

        const preview = URL.createObjectURL(file);
        setEscenas(prev =>
            prev.map(esc => (esc.id === id ? { ...esc, file, preview, existingUrl: null } : esc))
        );
    };

    // ══════════════════════════════════════
    //  EDIT / DELETE HANDLERS
    // ══════════════════════════════════════

    const handleEdit = (momento) => {
        setEditingId(momento.id);
        setTitulo(momento.titulo);
        setPeriodoInicio(momento.periodo_inicio !== "Actualidad" ? momento.periodo_inicio : "");
        setPeriodoFin(momento.periodo_fin !== "Actualidad" ? momento.periodo_fin : "");
        setLat(momento.lat);
        setLng(momento.lng);

        const loadedEscenas = momento.escenas.map((e, idx) => ({
            id: Date.now() + idx,
            nombre: e.nombre_escena,
            narracion: e.narracion,
            file: null,
            preview: e.imagen_url,
            existingUrl: e.imagen_url,
        }));

        setEscenas(loadedEscenas.length > 0 ? loadedEscenas : [crearEscenaVacia()]);
        setStatus({ type: "", message: "" });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const cancelEdit = () => {
        setEditingId(null);
        resetForm();
    };

    const handleDeleteConfirmed = async () => {
        const id = confirmDelete.id;
        setConfirmDelete({ open: false, id: null, titulo: "" });

        try {
            const res = await apiFetch(`/api/momentos/${id}`, { method: "DELETE" });
            if (res.ok) {
                setStatus({ type: "success", message: t('cms.toast_deleted') });
                cargarMomentos();
                if (editingId === id) cancelEdit();
            } else {
                throw new Error(t('cms.toast_err_delete'));
            }
        } catch (err) {
            setStatus({ type: "error", message: err.message });
        }
    };

    // ══════════════════════════════════════
    //  FORM SUBMIT
    // ══════════════════════════════════════

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ type: "", message: "" });

        // ── Validaciones ──
        if (!titulo.trim()) {
            setStatus({ type: "error", message: t('cms.toast_req_title') });
            return;
        }

        for (let i = 0; i < escenas.length; i++) {
            const esc = escenas[i];
            if (!esc.nombre.trim() || !esc.narracion.trim()) {
                setStatus({ type: "error", message: t('cms.toast_req_scene').replace('{n}', i + 1) });
                return;
            }
            if (!esc.file && !esc.existingUrl) {
                setStatus({ type: "error", message: t('cms.toast_req_img').replace('{n}', i + 1) });
                return;
            }
        }

        try {
            setUploading(true);
            setUploadProgress(0);

            // ── Subida secuencial a Cloudinary ──
            const escenasFinales = [];
            for (let i = 0; i < escenas.length; i++) {
                const esc = escenas[i];
                let url = esc.existingUrl;

                if (esc.file) {
                    setStatus({ type: "info", message: t('cms.toast_uploading').replace('{n}', i + 1).replace('{total}', escenas.length) });
                    url = await uploadToCloudinary(esc.file);
                }

                escenasFinales.push({
                    nombre_escena: esc.nombre,
                    imagen_url: url,
                    narracion: esc.narracion,
                    orden: i + 1,
                });
            }

            setStatus({ type: "info", message: t('cms.toast_saving') });

            const payload = {
                titulo,
                admin_email: userEmail,
                lat: parseFloat(lat) || 0,
                lng: parseFloat(lng) || 0,
                periodo_inicio: periodoInicio || "Actualidad",
                periodo_fin: periodoFin || "Actualidad",
                escenas: escenasFinales,
            };

            const endpoint = editingId ? `/api/momentos/${editingId}` : "/api/momentos";
            const method = editingId ? "PUT" : "POST";

            const res = await apiFetch(endpoint, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                setStatus({
                    type: "success",
                    message: editingId ? t('cms.toast_updated') : t('cms.toast_created'),
                });
                resetForm();
                setEditingId(null);
                cargarMomentos();
            } else {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || "Error en la respuesta del servidor");
            }
        } catch (err) {
            console.error(err);
            setStatus({ type: "error", message: err.message || t('cms.toast_err_general') });
        } finally {
            setUploading(false);
            setUploadProgress(0);
        }
    };

    const resetForm = () => {
        setTitulo("");
        setPeriodoInicio("");
        setPeriodoFin("");
        setLat("");
        setLng("");
        setEscenas([crearEscenaVacia()]);
    };

    // ══════════════════════════════════════
    //  RBAC: Acceso Denegado
    // ══════════════════════════════════════

    if (esAdmin === null) return null;

    if (!esAdmin) {
        return (
            <div className="creador-denied">
                <Shield size={64} className="denied-icon" />
                <h2>{t('cms.denied_title')}</h2>
                <p>{t('cms.denied_desc')}</p>
                <button className="back-btn" onClick={() => navigate("/map")}>
                    <ArrowLeft size={18} /> {t('cms.back_map')}
                </button>
            </div>
        );
    }

    // ══════════════════════════════════════
    //  RENDER
    // ══════════════════════════════════════

    return (
        <div className="creador-view">
            <header className="creador-header">
                <div className="creador-header-inner">
                    <h1>
                        <Shield size={28} className="header-shield-icon" />
                        {t('cms.title')}
                    </h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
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
                        <button className="back-btn" onClick={() => navigate("/map")}>
                            <ArrowLeft size={18} /> {t('cms.back_map')}
                        </button>
                    </div>
                </div>
            </header>

            <main className="creador-content">
                {/* ═══════ FORMULARIO ═══════ */}
                <section className="creador-form-section">
                    <form className="escenas-form" onSubmit={handleSubmit}>
                        <div className="form-section-title">
                            <h2>{editingId ? t('cms.edit_moment') : t('cms.new_moment')}</h2>
                            {editingId && (
                                <button type="button" className="cancel-edit-btn" onClick={cancelEdit}>
                                    <X size={16} /> {t('cms.cancel_edit')}
                                </button>
                            )}
                        </div>

                        {/* Campos generales */}
                        <div className="form-group-row">
                            <div className="escenas-form__field flex-2">
                                <label><FileText size={16} /> {t('cms.moment_title')}</label>
                                <input
                                    type="text"
                                    required
                                    value={titulo}
                                    onChange={(e) => setTitulo(e.target.value)}
                                    placeholder={t('cms.moment_title_ph')}
                                />
                            </div>
                        </div>

                        <div className="form-group-row">
                            <div className="escenas-form__field">
                                <label><Calendar size={16} /> {t('cms.start_period')}</label>
                                <input
                                    type="text"
                                    value={periodoInicio}
                                    onChange={(e) => setPeriodoInicio(e.target.value)}
                                    placeholder={t('cms.start_period_ph')}
                                />
                            </div>
                            <div className="escenas-form__field">
                                <label><Calendar size={16} /> {t('cms.end_period')}</label>
                                <input
                                    type="text"
                                    value={periodoFin}
                                    onChange={(e) => setPeriodoFin(e.target.value)}
                                    placeholder={t('cms.end_period_ph')}
                                />
                            </div>
                        </div>

                        <div className="form-group-row">
                            <div className="escenas-form__field">
                                <label><MapPin size={16} /> {t('cms.latitude')}</label>
                                <input
                                    type="number"
                                    step="any"
                                    value={lat}
                                    onChange={(e) => setLat(e.target.value)}
                                    placeholder={t('cms.latitude_ph')}
                                />
                            </div>
                            <div className="escenas-form__field">
                                <label><Globe size={16} /> {t('cms.longitude')}</label>
                                <input
                                    type="number"
                                    step="any"
                                    value={lng}
                                    onChange={(e) => setLng(e.target.value)}
                                    placeholder={t('cms.longitude_ph')}
                                />
                            </div>
                        </div>

                        {/* ═══════ ESCENAS 360° ═══════ */}
                        <div className="escenas-list">
                            <h3>{t('cms.scenes')} ({escenas.length}/5)</h3>

                            {escenas.map((escena, index) => (
                                <div key={escena.id} className="escena-slot">
                                    <div className="escena-slot-header">
                                        <h4>Escena {index + 1}</h4>
                                        {escenas.length > 1 && (
                                            <button
                                                type="button"
                                                className="remove-escena-btn"
                                                onClick={() => handleRemoveEscena(escena.id)}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>

                                    <div className="escenas-form__field">
                                        <label>{t('cms.scene_name')}</label>
                                        <input
                                            type="text"
                                            required
                                            value={escena.nombre}
                                            onChange={(e) => handleEscenaChange(escena.id, "nombre", e.target.value)}
                                            placeholder={t('cms.scene_name_ph')}
                                        />
                                    </div>

                                    <div className="escenas-form__field">
                                        <label>{t('cms.narration')}</label>
                                        <textarea
                                            required
                                            value={escena.narracion}
                                            onChange={(e) => handleEscenaChange(escena.id, "narracion", e.target.value)}
                                            placeholder={t('cms.narration_ph')}
                                            rows="3"
                                        />
                                    </div>

                                    <div className="escenas-form__field">
                                        <label><ImageIcon size={16} /> {t('cms.image')}</label>
                                        <div className="file-upload-wrapper">
                                            <input
                                                type="file"
                                                accept="image/jpeg, image/png"
                                                onChange={(e) => handleImageChange(escena.id, e)}
                                                className="file-input"
                                            />
                                            {escena.preview && (
                                                <div className="image-preview">
                                                    <img src={escena.preview} alt={`Preview escena ${index + 1}`} />
                                                    <div className="preview-overlay">
                                                        <CheckCircle size={24} />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {escenas.length < 5 && (
                                <button type="button" className="add-escena-btn" onClick={handleAddEscena}>
                                    <Plus size={20} /> {t('cms.add_scene')}
                                </button>
                            )}
                        </div>

                        {/* Status Banner */}
                        {status.message && (
                            <div className={`status-banner status-${status.type}`}>
                                {status.type === "error" ? <AlertTriangle size={20} /> : <CheckCircle size={20} />}
                                {status.message}
                            </div>
                        )}

                        {/* Upload Progress */}
                        {uploading && (
                            <div className="upload-progress-container">
                                <div className="progress-bar-bg">
                                    <div
                                        className="progress-bar-fill"
                                        style={{ width: `${uploadProgress}%` }}
                                    />
                                </div>
                                <span className="progress-text">{uploadProgress.toFixed(0)}%</span>
                            </div>
                        )}

                        {/* Submit */}
                        <button type="submit" className="submit-btn" disabled={uploading}>
                            {uploading ? (
                                <Loader className="animate-spin" size={20} />
                            ) : editingId ? (
                                <Edit3 size={20} />
                            ) : (
                                <Upload size={20} />
                            )}
                            {uploading ? t('cms.processing') : editingId ? t('cms.save_changes') : t('cms.create_moment')}
                        </button>
                    </form>
                </section>

                {/* ═══════ LISTA DE MOMENTOS ═══════ */}
                <aside className="creador-list-section">
                    <h2>{t('cms.created_moments')}</h2>

                    {loadingMomentos ? (
                        <div className="loading-state">
                            <Loader className="animate-spin" size={32} />
                        </div>
                    ) : momentos.length === 0 ? (
                        <div className="empty-state">{t('cms.no_moments')}</div>
                    ) : (
                        <div className="momentos-grid">
                            {momentos?.map((momento) => (
                                <div
                                    key={momento.id}
                                    className={`momento-card ${editingId === momento.id ? "editing" : ""}`}
                                >
                                    <div
                                        className="momento-card-header"
                                        onClick={() =>
                                            setExpandedMomento(expandedMomento === momento.id ? null : momento.id)
                                        }
                                    >
                                        <div className="momento-info">
                                            <h3>{momento.titulo}</h3>
                                            <span className="momento-meta">
                                                {momento.escenas?.length || 0} escenas • {momento.periodo_inicio}
                                            </span>
                                        </div>
                                        {expandedMomento === momento.id ? (
                                            <ChevronUp size={20} />
                                        ) : (
                                            <ChevronDown size={20} />
                                        )}
                                    </div>

                                    {expandedMomento === momento.id && (
                                        <div className="momento-card-body">
                                            <div className="escenas-mini-list">
                                                {momento.escenas?.map((esc, i) => (
                                                    <div key={esc.id} className="escena-mini-item">
                                                        <span className="escena-mini-num">{i + 1}</span>
                                                        <span className="escena-mini-name">{esc.nombre_escena}</span>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="momento-card-actions">
                                                <button
                                                    className="edit-btn"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleEdit(momento);
                                                    }}
                                                >
                                                    <Edit3 size={16} /> {t('cms.edit')}
                                                </button>
                                                <button
                                                    className="delete-btn"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setConfirmDelete({
                                                            open: true,
                                                            id: momento.id,
                                                            titulo: momento.titulo,
                                                        });
                                                    }}
                                                >
                                                    <Trash2 size={16} /> {t('cms.delete')}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </aside>
            </main>

            {/* ConfirmModal para eliminar */}
            <ConfirmModal
                isOpen={confirmDelete.open}
                title={t('cms.modal_del_title')}
                message={t('cms.modal_del_msg')}
                contentPreview={confirmDelete.titulo}
                confirmText={t('cms.modal_confirm')}
                confirmColor="red"
                onConfirm={handleDeleteConfirmed}
                onCancel={() => setConfirmDelete({ open: false, id: null, titulo: "" })}
            />
        </div>
    );
}
