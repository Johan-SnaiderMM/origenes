// ============================================================
// 📝 FormularioSugerencias — Modal de sugerencias de la comunidad
// Permite a los usuarios proponer nuevos momentos históricos
// para expandir el Proyecto Orígenes.
// ============================================================

import { useState, useRef, useCallback } from "react";
import emailjs from "@emailjs/browser";
import { useLanguage } from "../context/LanguageContext";
import "../styles/formularioSugerencias.css";

// ── Iconos SVG inline ──────────────────────────────────────────
function IconClose() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"
      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function IconPlus() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
  );
}

function IconTrash() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15"
      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );
}

function IconUpload() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"
      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
    </svg>
  );
}

function IconSend() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18"
      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
    </svg>
  );
}

function IconBook() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22"
      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
    </svg>
  );
}

// ── Constantes ─────────────────────────────────────────────────
const MAX_ESCENAS = 5;
const MAX_IMAGENES = 5;
const ACCEPTED_IMAGE_TYPES = ".jpg,.jpeg,.png,.webp";
const MAX_IMAGE_SIZE_MB = 10;

// ── Componente principal ───────────────────────────────────────
export default function FormularioSugerencias({ isOpen, onClose }) {
  const { t } = useLanguage();
  // Estado del formulario
  const [titulo, setTitulo] = useState("");
  const [escenas, setEscenas] = useState([""]);
  const [contexto, setContexto] = useState("");
  const [imagenesGuia, setImagenesGuia] = useState([]);
  const [imagenesPreview, setImagenesPreview] = useState([]);

  // Estado de UI
  const [errors, setErrors] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [submitText, setSubmitText] = useState("");

  const fileInputRef = useRef(null);

  // ── Manejo de escenas dinámicas ──────────────────────────────
  const addEscena = useCallback(() => {
    if (escenas.length < MAX_ESCENAS) {
      setEscenas(prev => [...prev, ""]);
    }
  }, [escenas.length]);

  const removeEscena = useCallback((index) => {
    if (escenas.length > 1) {
      setEscenas(prev => prev.filter((_, i) => i !== index));
    }
  }, [escenas.length]);

  const updateEscena = useCallback((index, value) => {
    setEscenas(prev => prev.map((e, i) => i === index ? value : e));
  }, []);

  // ── Manejo de imágenes (múltiples, hasta MAX_IMAGENES) ───────
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    const nuevasImagenes = [];
    const nuevasPreviews = [];

    for (const file of files) {
      // Validar límite total
      if (imagenesGuia.length + nuevasImagenes.length >= MAX_IMAGENES) {
        setErrors(prev => ({ ...prev, imagen: t('suggestions.error_img_max').replace('{max}', MAX_IMAGENES) }));
        break;
      }
      // Validar tipo
      if (!validTypes.includes(file.type)) {
        setErrors(prev => ({ ...prev, imagen: t('suggestions.error_img_type') }));
        continue;
      }
      // Validar tamaño
      if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
        setErrors(prev => ({ ...prev, imagen: t('suggestions.error_img_size').replace('{size}', MAX_IMAGE_SIZE_MB) }));
        continue;
      }
      nuevasImagenes.push(file);
    }

    if (nuevasImagenes.length === 0) return;
    setErrors(prev => ({ ...prev, imagen: null }));

    // Generar previews
    let loadedCount = 0;
    nuevasImagenes.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        nuevasPreviews.push(ev.target.result);
        loadedCount++;
        if (loadedCount === nuevasImagenes.length) {
          setImagenesGuia(prev => [...prev, ...nuevasImagenes]);
          setImagenesPreview(prev => [...prev, ...nuevasPreviews]);
        }
      };
      reader.readAsDataURL(file);
    });

    // Reset input para permitir re-seleccionar el mismo archivo
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeImagen = (index) => {
    setImagenesGuia(prev => prev.filter((_, i) => i !== index));
    setImagenesPreview(prev => prev.filter((_, i) => i !== index));
  };

  // ── Validación ───────────────────────────────────────────────
  const validate = () => {
    const newErrors = {};

    if (!titulo.trim()) {
      newErrors.titulo = t('suggestions.error_title');
    }

    const escenasValidas = escenas.filter(e => e.trim() !== "");
    if (escenasValidas.length === 0) {
      newErrors.escenas = t('suggestions.error_scenes');
    }

    if (!contexto.trim()) {
      newErrors.contexto = t('suggestions.error_context');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ── Envío: Cloudinary (imagen) → EmailJS (correo) ─────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setEnviando(true);
    setErrors(prev => ({ ...prev, submit: null }));

    try {
      // ── Paso 1: Subir imágenes a Cloudinary (si existen) ─────
      let imageUrls = [];

      if (imagenesGuia.length > 0) {
        setSubmitText(t('suggestions.uploading').replace('{count}', imagenesGuia.length));

        for (let i = 0; i < imagenesGuia.length; i++) {
          setSubmitText(t('suggestions.uploading_n').replace('{n}', i + 1).replace('{total}', imagenesGuia.length));

          const cloudinaryData = new FormData();
          cloudinaryData.append("file", imagenesGuia[i]);
          cloudinaryData.append("upload_preset", import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);

          const cloudinaryRes = await fetch(
            `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
            { method: "POST", body: cloudinaryData }
          );

          if (!cloudinaryRes.ok) {
            const errBody = await cloudinaryRes.text();
            throw new Error(`Cloudinary HTTP ${cloudinaryRes.status}: ${errBody}`);
          }

          const cloudinaryJson = await cloudinaryRes.json();
          imageUrls.push(cloudinaryJson.secure_url);
        }
      }

      // ── Paso 2: Enviar datos via EmailJS ─────────────────────
      setSubmitText(t('suggestions.sending'));

      const escenasValidas = escenas.filter(esc => esc.trim() !== "");
      const templateParams = {
        titulo_momento: titulo.trim(),
        contexto_narrativo: contexto.trim(),
        escenas_propuestas: escenasValidas
          .map((esc, index) => `Escena ${index + 1}: ${esc.trim()}`)
          .join(" | "),
        url_imagen: imageUrls.length > 0 ? imageUrls.join(" | ") : "Sin imágenes adjuntas",
      };

      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        templateParams,
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );

      setEnviado(true);

      // Cierre automático tras 3s de mostrar el mensaje de éxito
      setTimeout(() => {
        resetForm();
        onClose();
      }, 3000);

    } catch (err) {
      console.error("[Orígenes] Error al enviar sugerencia:", err);
      setErrors(prev => ({
        ...prev,
        submit: t('suggestions.error_submit'),
      }));
    } finally {
      setEnviando(false);
      setSubmitText("");
    }
  };

  const resetForm = () => {
    setTitulo("");
    setEscenas([""]);
    setContexto("");
    setImagenesGuia([]);
    setImagenesPreview([]);
    setErrors({});
    setEnviado(false);
    setEnviando(false);
    setSubmitText("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !enviando) {
      resetForm();
      onClose();
    }
  };

  if (!isOpen) return null;

  // ── Vista de "Enviado con éxito" ─────────────────────────────
  if (enviado) {
    return (
      <div className="sug-overlay" onClick={handleOverlayClick}>
        <div className="sug-modal sug-modal--success">
          <div className="sug-success">
            <div className="sug-success__icon">✨</div>
            <h3 className="sug-success__title">{t('suggestions.success_title')}</h3>
            <p className="sug-success__text">
              {t('suggestions.success_msg')}
            </p>
            <div className="sug-success__loader"></div>
          </div>
        </div>
      </div>
    );
  }

  // ── Formulario principal ─────────────────────────────────────
  return (
    <div className="sug-overlay" onClick={handleOverlayClick}>
      <div className="sug-modal" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="sug-header">
          <div className="sug-header__left">
            <div className="sug-header__icon-wrap">
              <IconBook />
            </div>
            <div>
              <h2 className="sug-header__title">{t('suggestions.modal_title')}</h2>
              <p className="sug-header__subtitle">
                {t('suggestions.modal_subtitle')}
              </p>
            </div>
          </div>
          <button
            className="sug-header__close"
            onClick={() => { resetForm(); onClose(); }}
            aria-label="Cerrar formulario"
            disabled={enviando}
          >
            <IconClose />
          </button>
        </div>

        {/* Form body */}
        <form className="sug-body" onSubmit={handleSubmit} noValidate>

          {/* ── Título del Momento ── */}
          <div className="sug-field">
            <label className="sug-label" htmlFor="sug-titulo">
              {t('suggestions.title_label')} <span className="sug-required">*</span>
            </label>
            <input
              id="sug-titulo"
              type="text"
              className={`sug-input ${errors.titulo ? "sug-input--error" : ""}`}
              placeholder={t('suggestions.title_placeholder')}
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              disabled={enviando}
              maxLength={120}
            />
            {errors.titulo && <span className="sug-error">{errors.titulo}</span>}
          </div>

          {/* ── Escenas dinámicas ── */}
          <div className="sug-field">
            <label className="sug-label">
              {t('suggestions.scenes_label')} <span className="sug-required">*</span>
            </label>
            <p className="sug-hint">
              {t('suggestions.scenes_hint').replace('{max}', MAX_ESCENAS)}
            </p>

            <div className="sug-escenas">
              {escenas.map((escena, index) => (
                <div key={index} className="sug-escena-row">
                  <span className="sug-escena-num">{index + 1}</span>
                  <input
                    type="text"
                    className={`sug-input sug-input--escena ${errors.escenas && !escena.trim() ? "sug-input--error" : ""}`}
                    placeholder={t('suggestions.scene_placeholder').replace('{n}', index + 1)}
                    value={escena}
                    onChange={(e) => updateEscena(index, e.target.value)}
                    disabled={enviando}
                    maxLength={100}
                  />
                  {escenas.length > 1 && (
                    <button
                      type="button"
                      className="sug-escena-remove"
                      onClick={() => removeEscena(index)}
                      aria-label={`Eliminar escena ${index + 1}`}
                      disabled={enviando}
                    >
                      <IconTrash />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {escenas.length < MAX_ESCENAS && (
              <button
                type="button"
                className="sug-add-escena"
                onClick={addEscena}
                disabled={enviando}
              >
                <IconPlus />
                <span>{t('suggestions.add_scene')}</span>
              </button>
            )}
            {errors.escenas && <span className="sug-error">{errors.escenas}</span>}
          </div>

          {/* ── Aporte Narrativo ── */}
          <div className="sug-field">
            <label className="sug-label" htmlFor="sug-contexto">
              {t('suggestions.narrative_label')} <span className="sug-required">*</span>
            </label>
            <p className="sug-hint">
              {t('suggestions.narrative_hint')}
            </p>
            <textarea
              id="sug-contexto"
              className={`sug-textarea ${errors.contexto ? "sug-input--error" : ""}`}
              placeholder={t('suggestions.narrative_placeholder')}
              value={contexto}
              onChange={(e) => setContexto(e.target.value)}
              disabled={enviando}
              rows={8}
              maxLength={70000}
            />
            <div className="sug-char-count">
              {contexto.length.toLocaleString()} / 70,000
            </div>
            {errors.contexto && <span className="sug-error">{errors.contexto}</span>}
          </div>

          {/* ── Imágenes Guía (hasta 5) ── */}
          <div className="sug-field">
            <label className="sug-label">{t('suggestions.images_label').replace('{count}', imagenesGuia.length).replace('{max}', MAX_IMAGENES)}</label>
            <p className="sug-hint sug-hint--note">
              {t('suggestions.images_hint').replace('{max}', MAX_IMAGENES)}
            </p>

            {/* Previews de imágenes seleccionadas */}
            {imagenesPreview.length > 0 && (
              <div className="sug-images-grid">
                {imagenesPreview.map((preview, index) => (
                  <div key={index} className="sug-image-preview">
                    <img src={preview} alt={`Vista previa ${index + 1}`} />
                    <button
                      type="button"
                      className="sug-image-preview__remove"
                      onClick={() => removeImagen(index)}
                      aria-label={`Eliminar imagen ${index + 1}`}
                      disabled={enviando}
                    >
                      <IconClose />
                    </button>
                    <span className="sug-image-preview__name">{imagenesGuia[index]?.name}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Dropzone (solo si hay espacio para más imágenes) */}
            {imagenesGuia.length < MAX_IMAGENES && (
              <div
                className="sug-dropzone"
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && fileInputRef.current?.click()}
              >
                <IconUpload />
                <span className="sug-dropzone__text">
                  {t('suggestions.dropzone_text')}
                </span>
                <span className="sug-dropzone__formats">
                  {t('suggestions.dropzone_formats').replace('{size}', MAX_IMAGE_SIZE_MB)}
                </span>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_IMAGE_TYPES}
              onChange={handleImageChange}
              style={{ display: "none" }}
              disabled={enviando}
              multiple
            />
            {errors.imagen && <span className="sug-error">{errors.imagen}</span>}
          </div>

          {/* ── Error de envío ── */}
          {errors.submit && (
            <div className="sug-submit-error">{errors.submit}</div>
          )}

          {/* ── Botones ── */}
          <div className="sug-footer">
            <button
              type="button"
              className="sug-btn sug-btn--cancel"
              onClick={() => { resetForm(); onClose(); }}
              disabled={enviando}
            >
              {t('suggestions.cancel')}
            </button>
            <button
              type="submit"
              className="sug-btn sug-btn--submit"
              disabled={enviando}
            >
              {enviando ? (
                <>
                  <span className="sug-spinner"></span>
                  {submitText || t('suggestions.submitting')}
                </>
              ) : (
                <>
                  <IconSend />
                  {t('suggestions.submit')}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
