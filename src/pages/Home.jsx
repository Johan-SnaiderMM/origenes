import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "../components/Navbar";
import { useRecorrido } from "../context/useRecorrido";
import { useLanguage } from "../context/LanguageContext";
import { unlockAudio } from "../audio/audioController";
import { isGuest } from "../utils/session";
import "../styles/home.css";
import "../styles/footer.css";

export default function Home() {
    const navigate = useNavigate();
    const { modo, setModo } = useRecorrido();
    const { t } = useLanguage();
    const guest = isGuest();

    useEffect(() => {
        const email = localStorage.getItem("userEmail");
        if (!email && !isGuest()) navigate("/login");
    }, [navigate]);

    return (
        <div className="home-view">
            <Navbar />

            <main className="home-hero">
                <h1 className="home-hero__title">
                    {t("home.title")}
                </h1>

                <p className="home-hero__description">
                    {t("home.description")}
                </p>

                <div className="home-hero__btns">
                    <button
                        className="hero-btn hero-btn--primary"
                        onClick={() => {
                            unlockAudio(); // Desbloquear audio desde el gesto del usuario
                            setModo("solo");
                            navigate("/map");
                        }}
                    >
                        {t("home.btn_solo")}
                    </button>
                    {!guest && (
                        <button
                            className="hero-btn hero-btn--secondary"
                            onClick={() => {
                                unlockAudio(); // Desbloquear audio desde el gesto del usuario
                                setModo("grupo");
                                navigate("/select-role");
                            }}
                        >
                            {t("home.btn_group")}
                        </button>
                    )}
                    <button
                        className="hero-btn hero-btn--community"
                        onClick={() => navigate("/comunidad")}
                    >
                        {t("home.btn_community")}
                    </button>
                </div>

                {guest && <p className="home-hero__guest-note">{t("home.guest_note")}</p>}
            </main>

            <footer className="premium-footer">
                <p className="premium-footer__text">
                    © 2026 <span className="premium-footer__brand">{t("home.footer_brand")}</span> — {t("home.footer").replace(/© 2026 Orígenes de Urabá — /, "")}
                </p>
            </footer>
        </div>
    );
}
