import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { useRecorrido } from "../context/useRecorrido";
import { useUI } from "../context/UIContext";
import { generateGroupId } from "../utils/generateGroupId";
import { apiFetch } from "../utils/api";
import { useState, useEffect } from "react";
import { clearSession, isGuest } from "../utils/session";
import Navbar from "../components/Navbar";
import "../styles/selectRole.css";
import "../styles/footer.css";

export default function SelectRole() {
  const navigate = useNavigate();
  const { modo, setModo, setEsLider, setGroupId, cerrarGrupo } = useRecorrido();
  const { showAlert } = useUI();
  const { t } = useLanguage();
  const [codigo, setCodigo] = useState("");

  // El recorrido en grupo escribe en la base de datos: no está disponible para invitados.
  useEffect(() => {
    if (isGuest()) {
      navigate("/");
      return;
    }
    // Los grupos piden sesión: si venció, hay que volver a entrar antes de crear o unirse.
    apiFetch("/api/auth/yo")
      .then((res) => {
        if (res.status !== 401 && res.status !== 403) return;
        clearSession();
        navigate("/login");
      })
      .catch(() => {});
  }, [navigate]);

  const handleBack = () => {
    cerrarGrupo();
    navigate("/");
  };

  const crearGrupo = () => {
    const nuevoCodigo = generateGroupId();
    localStorage.removeItem(`group_closed_${nuevoCodigo}`);
    setModo("grupo");
    setEsLider(true);
    setGroupId(nuevoCodigo);
    navigate("/map");
  };

  const unirseAGrupo = async () => {
    if (codigo.length !== 4) {
      await showAlert(t('selectRole.code_incomplete_title'), t('selectRole.code_incomplete_msg'));
      return;
    }

    const fullId = `URABA-${codigo}`;
    
    try {
      const response = await apiFetch(`/api/groups/${fullId}/check-leader`);
      const data = await response.json();

      if (!data.active) {
        await showAlert(t('selectRole.leader_not_found_title'), t('selectRole.leader_not_found_msg'));
        return;
      }
    } catch (err) {
      await showAlert(t('selectRole.connection_error_title'), t('selectRole.connection_error_msg'));
      return;
    }

    setModo("grupo");
    setEsLider(false);
    setGroupId(fullId);
    navigate("/map");
  };

  return (
    <div className="select-role-view">
      <Navbar onBack={handleBack} backLabel={t('selectRole.back')} modo={modo} />

      <main className="select-role__main">
        <h1 className="select-role__title">
          {t('selectRole.title')}
        </h1>

        <p className="select-role__description">
          {t('selectRole.description')}
        </p>

        <div className="role-cards">
          {/* 👑 LÍDER */}
          <div className="role-card">
            <div>
              <h3 className="role-card__title">
                {t('selectRole.create_title')}
              </h3>
              <p className="role-card__description">
                {t('selectRole.create_desc')}
              </p>
            </div>

            <button
              className="hero-btn hero-btn--primary"
              style={{ marginTop: "2rem", width: "100%" }}
              onClick={crearGrupo}
            >
              {t('selectRole.create_btn')}
            </button>
          </div>

          {/* 👥 ACOMPAÑANTE */}
          <div className="role-card">
            <div>
              <h3 className="role-card__title">
                {t('selectRole.join_title')}
              </h3>
              <p className="role-card__description">
                {t('selectRole.join_desc')}
              </p>

              <input
                type="text"
                value={codigo ? `URABA-${codigo}` : ""}
                placeholder="URABA-0000"
                className="role-card__input"
                onChange={(e) => {
                  let value = e.target.value.replace("URABA-", "");
                  value = value.replace(/\D/g, "");
                  if (value.length <= 4) setCodigo(value);
                }}
              />
            </div>

            <button
              className="hero-btn hero-btn--secondary"
              style={{ marginTop: "2rem", width: "100%" }}
              onClick={unirseAGrupo}
              disabled={codigo.length !== 4}
            >
              {t('selectRole.join_btn')}
            </button>
          </div>
        </div>
      </main>

      <footer className="premium-footer">
        <p className="premium-footer__text">
          © 2026 <span className="premium-footer__brand">Orígenes de Urabá</span> · {t('selectRole.footer_tag')}
        </p>
      </footer>
    </div>
  );
}

