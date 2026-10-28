import { Routes, Route, useLocation } from "react-router-dom";
import { useState, useEffect, Suspense, lazy } from "react";
import Home from "./pages/Home";
import MapView from "./pages/MapView";
import EventScene from "./pages/EventScene";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SelectRole from "./pages/SelectRole";
import Comunidad from "./pages/Comunidad";
import VerificarCorreo from "./pages/VerificarCorreo";
import CreadorEscenas from "./pages/CreadorEscenas";
import PanelModeracion from "./pages/PanelModeracion";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import AdminMetrics from "./pages/AdminMetrics";

// Lazy-load del tour para no afectar el bundle principal
const OnboardingTour = lazy(() => import("./components/OnboardingTour"));

// Lazy-load de la pantalla de mantenimiento (solo se carga si es necesario)
const MaintenanceScreen = lazy(() => import("./components/MaintenanceScreen"));

export default function App() {
  const location = useLocation();
  const [showTour, setShowTour] = useState(false);

  // ── Modo Mantenimiento con bypass admin ──
  const isMaintenanceMode = import.meta.env.VITE_MAINTENANCE_MODE === "true";

  useEffect(() => {
    if (!isMaintenanceMode) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("bypass") === "origenes2026") {
      sessionStorage.setItem("maintenance_bypass", "true");
      // Limpiar el parámetro de la URL para que no quede visible
      const cleanUrl = window.location.pathname + window.location.hash;
      window.history.replaceState(null, "", cleanUrl);
    }
  }, [isMaintenanceMode]);

  const hasBypass = sessionStorage.getItem("maintenance_bypass") === "true";
  const showMaintenance = isMaintenanceMode && !hasBypass;

  // Detectar si mostrar el tour (solo la primera vez, solo cuando el usuario está logueado en Home)
  useEffect(() => {
    if (showMaintenance) return; // No activar tour durante mantenimiento
    const email = localStorage.getItem("userEmail");
    if (
      email &&
      location.pathname === "/" &&
      !localStorage.getItem("origenes_onboarding_done")
    ) {
      setShowTour(true);
    }
  }, [location.pathname, showMaintenance]);

  return (
    <>
      {/* Modo mantenimiento — bloquea toda la app */}
      {showMaintenance && (
        <Suspense fallback={null}>
          <MaintenanceScreen />
        </Suspense>
      )}

      {/* App normal (solo si NO hay mantenimiento) */}
      {!showMaintenance && (
        <>
          {/* Tour guiado contextual (primera vez) */}
          {showTour && (
            <Suspense fallback={null}>
              <OnboardingTour
                onComplete={() => {
                  localStorage.setItem("origenes_onboarding_done", "true");
                  setShowTour(false);
                }}
              />
            </Suspense>
          )}

          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/map" element={<MapView />} />
            <Route path="/login" element={<Login />} />
            <Route path="/event/:id" element={<EventScene />} />
            <Route path="/register" element={<Register />} />
            <Route path="/select-role" element={<SelectRole />} />
            <Route path="/comunidad" element={<Comunidad />} />
            <Route path="/verificar" element={<VerificarCorreo />} />
            <Route path="/creador" element={<CreadorEscenas />} />
            <Route path="/moderacion" element={<PanelModeracion />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/admin/metrics" element={<AdminMetrics />} />
          </Routes>
        </>
      )}
    </>
  );
}

