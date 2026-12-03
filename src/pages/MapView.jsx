import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../utils/api";
import Navbar from "../components/Navbar";
import FormularioSugerencias from "../components/FormularioSugerencias";
import { unlockAudio } from "../audio/audioController";
import { useRecorrido } from "../context/useRecorrido";
import { useUI } from "../context/UIContext";
import { useLanguage } from "../context/LanguageContext";
import { isGuest } from "../utils/session";
import hitosES from "../data/historiaUraba.json";
import hitosEN from "../data/historiaUraba_en.json";
import "../styles/mapView.css";
import "../styles/footer.css";
import "../styles/formularioSugerencias.css";

// ── Lista de administradores autorizados ──
const ADMIN_EMAILS = [
    "admin3@example.com",
    "admin1@example.com",
    "admin2@example.com",
    "admin4@example.com",
    "admin5@example.com",
    "admin6@example.com",
];

export default function MapView() {
  const { groupId, esLider, modo, currentMomentId, participantes, setGroupId, cerrarGrupo } = useRecorrido();
  const { showConfirm } = useUI();
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const [showSugerencias, setShowSugerencias] = useState(false);
  const userEmail = (localStorage.getItem("userEmail") || "").trim().toLowerCase();
  const isAdmin = ADMIN_EMAILS.includes(userEmail);

  // ── Selección dinámica de hitos según idioma ──
  const hitos = lang === 'en' ? hitosEN : hitosES;

  // ── Momentos dinámicos del CMS + estáticos del JSON ──
  const [allEvents, setAllEvents] = useState(hitos);

  // 🔄 Cargar momentos dinámicos del CMS y fusionar con estáticos
  useEffect(() => {
    const fetchDynamic = async () => {
      try {
        const res = await apiFetch("/api/momentos");
        if (!res.ok) {
          setAllEvents(hitos);
          return;
        }
        const data = await res.json();
        const momentos = Array.isArray(data) ? data : (data.momentos || []);

        // ── Función auxiliar para formatear periodo CMS ──
        const formatPeriodoCMS = (inicio, fin) => {
          if (!inicio && !fin) return t('map.no_date');
          if (!fin || fin === "Actualidad") {
            return inicio || "Sin fecha";
          }
          return `${inicio} - ${fin}`;
        };

        // Mapear momentos del CMS a la misma estructura que el JSON estático
        const dynamicEvents = momentos.map(m => ({
          id: `cms-${m.id}`,
          titulo: m.titulo,
          periodo: formatPeriodoCMS(m.periodo_inicio, m.periodo_fin),
          descripcionBase: m.escenas?.[0]?.narracion
            ? m.escenas[0].narracion.substring(0, 120) + "..."
            : "Momento histórico creado desde el CMS.",
          url_imagen_360: m.escenas?.[0]?.imagen_url || "/scenes/test_360.jpg",
          puntosClave: [],
          escenas: m.escenas || [],
          fromCMS: true,
        }));

        // Fusionar: estáticos primero, dinámicos después
        setAllEvents([...hitos, ...dynamicEvents]);
      } catch (err) {
        console.error("[MapView] Error cargando momentos dinámicos:", err);
        setAllEvents(hitos);
      }
    };
    fetchDynamic();
  }, [hitos, t]);

  // 🔄 Redirección automática si el grupo se cierra o el modo cambia
  useEffect(() => {
    if ((modo === "grupo" && !groupId) || (modo === null)) {
      navigate("/");
    }
  }, [modo, groupId, navigate]);

  // 🔄 Redirección automática para acompañantes hacia los momentos
  useEffect(() => {
    if (modo === "grupo" && !esLider && currentMomentId) {
      navigate(`/event/${currentMomentId}`);
    }
  }, [modo, esLider, currentMomentId, navigate]);

  const handleBack = async () => {
    if (modo === "grupo") {
      if (esLider) {
        // El líder decide cerrar el grupo para todos
        const confirmed = await showConfirm(
          t('map.close_group_title'),
          t('map.close_group_msg')
        );
        if (confirmed) {
          cerrarGrupo();
          navigate("/");
        }
      } else {
        // El acompañante solo sale él mismo
        setGroupId(null);
        navigate("/select-role");
      }
    } else {
      navigate("/");
    }
  };

  return (
    <div className="map-view">
      {/* 🔙 Navbar con botón de regreso */}
      <Navbar onBack={handleBack} backLabel="Volver" modo={modo} />

      <main className="map-view__main">
        <h2 className={`map-view__title ${modo === "solo" ? "map-view__title--solo" : ""}`}>
          {t('map.title')}
        </h2>

        {/* Información del grupo (solo si es modo grupo) */}
        {modo === "grupo" && groupId && (
          <>
            <section className="group-info-card">
              <div className="group-info-card__content">
                <span className="group-info-card__label">{t('map.group_code')}</span>
                <div className="group-info-card__code">{groupId}</div>
              </div>

              <div className="group-info-card__right">
                {esLider && (
                  <div className="participants-count" title={t('map.participants_online')}>
                    <span className="participants-count__icon">👥</span>
                    <span className="participants-count__number">{participantes}</span>
                  </div>
                )}

                <div className="group-info-card__role-pill"
                  style={{
                    background: "#1b5e20",
                    color: "white",
                    padding: "4px 10px",
                    borderRadius: "8px",
                    fontSize: "0.7rem",
                    fontWeight: "700"
                  }}>
                  {esLider ? t('map.role_leader') : t('map.role_participant')}
                </div>
              </div>
            </section>

            {!esLider && (
              <div className="companion-waiting-msg">
                <div className="spinner-small"></div>
                {t('map.waiting_for_leader')}
              </div>
            )}
          </>
        )}

        {/* Tarjetas de eventos */}
        <div className={`events-grid ${(!esLider && modo === "grupo") ? "events-grid--disabled" : ""}`}>
          {allEvents.map((event, index) => (
            <div
              key={event.id}
              className="event-card event-card--animated"
              onClick={() => {
                if (modo === "grupo" && !esLider) return;
                unlockAudio(); // Desbloquear audio con el gesto del usuario
                navigate(`/event/${event.id}`);
              }}
              role="button"
              tabIndex={0}
              style={{
                display: "flex", flexDirection: "column", gap: "8px",
                animationDelay: `${index * 100}ms`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="event-card__date">{event.periodo}</span>
                <span title="Experiencia AR Disponible" style={{ fontSize: "1.2rem", filter: "drop-shadow(0 0 4px rgba(16,185,129,0.5))" }}>👁️‍🗨️</span>
              </div>
              <h3 className="event-card__title">{event.titulo}</h3>
              <p style={{ fontSize: "0.85rem", color: "#a1a1aa", lineHeight: "1.4", flex: "1" }}>
                {event.descripcionBase}
              </p>
              <div className="event-card__arrow" style={{ alignSelf: "flex-end", marginTop: "auto", display: "flex", alignItems: "center", gap: "4px" }}>
                <span style={{ fontSize: "0.75rem", color: "#10b981", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.5px" }}>{t('map.view_ar')}</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="premium-footer">
        <p className="premium-footer__text">
          © 2026 <span className="premium-footer__brand">Orígenes de Urabá</span> — {t('map.footer_tag')}
        </p>
      </footer>

      {/* 📝 FAB: Admin → Gestionar Historia / User → Sugerir momento */}
      {isAdmin ? (
        <button
          className="fab-sugerencia fab-sugerencia--admin"
          onClick={() => navigate("/creador")}
          aria-label="Gestionar momentos históricos"
          id="fab-gestion"
          style={{
            background: "linear-gradient(135deg, #f59e0b, #d97706)",
            boxShadow: "0 4px 20px rgba(245,158,11,0.45), 0 0 40px rgba(245,158,11,0.15)",
            animation: "fab-glow 2s ease-in-out infinite alternate",
          }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 010-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="fab-sugerencia__tooltip">{t('map.manage_history')}</span>
        </button>
      ) : !isGuest() && (
        <button
          className="fab-sugerencia"
          onClick={() => setShowSugerencias(true)}
          aria-label="Sugerir un momento histórico"
          id="fab-sugerencias"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
          </svg>
          <span className="fab-sugerencia__tooltip">{t('map.suggest_moment')}</span>
        </button>
      )}

      {/* Modal de Sugerencias */}
      <FormularioSugerencias
        isOpen={showSugerencias}
        onClose={() => setShowSugerencias(false)}
      />

      {/* Glow animation for admin FAB */}
      <style>{`
        @keyframes fab-glow {
          from { box-shadow: 0 4px 20px rgba(245,158,11,0.45), 0 0 40px rgba(245,158,11,0.15); }
          to { box-shadow: 0 4px 28px rgba(245,158,11,0.65), 0 0 60px rgba(245,158,11,0.25); }
        }
      `}</style>
    </div>
  );
}
