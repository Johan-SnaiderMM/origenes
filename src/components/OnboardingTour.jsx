// ============================================================
// 🌿 OnboardingTour V4 — Tour Contextual Dinámico + i18n
// Navega por las páginas reales con spotlights y tooltips
// V4: i18n integration + 3 new community steps
// Props: onComplete — callback al terminar/omitir
// ============================================================
import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X, Rocket } from "lucide-react";
import { useRecorrido } from "../context/useRecorrido";
import { useLanguage } from "../context/LanguageContext";
import "../styles/onboarding.css";

// Padding around spotlight
const SPOT_PAD = 10;
// Gap between tooltip and spotlight
const TOOLTIP_GAP = 20;
// Delay after navigation before searching for target
const NAV_DELAY = 600;

// ─── Smart tooltip position calculator ───
// Tries preferred position first, then alternatives if it overlaps the target
function calcTooltipPos(targetRect, preferredPos, tooltipW, tooltipH) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isMobile = vw <= 640;

    // Spotlight rect (target + padding)
    const spot = {
        top: targetRect.top - SPOT_PAD,
        left: targetRect.left - SPOT_PAD,
        right: targetRect.right + SPOT_PAD,
        bottom: targetRect.bottom + SPOT_PAD,
    };

    // Try positions in priority order
    const positionOrder = isMobile
        ? ["bottom", "top"] // Mobile: always below or above
        : getPositionOrder(preferredPos);

    for (const pos of positionOrder) {
        const result = tryPosition(pos, spot, tooltipW, tooltipH, vw, vh);
        if (result) return result;
    }

    // Fallback: position with most available space
    return fallbackPosition(spot, tooltipW, tooltipH, vw, vh);
}

// Get ordered list of positions to try
function getPositionOrder(preferred) {
    const opposite = { bottom: "top", top: "bottom", right: "left", left: "right" };
    const all = ["bottom", "top", "right", "left"];
    const order = [preferred, opposite[preferred]];
    for (const p of all) {
        if (!order.includes(p)) order.push(p);
    }
    return order;
}

// Try to place tooltip at a given position, return null if it doesn't fit
function tryPosition(pos, spot, tooltipW, tooltipH, vw, vh) {
    let top, left, arrowDir;
    const margin = 12;

    switch (pos) {
        case "bottom":
            top = spot.bottom + TOOLTIP_GAP;
            left = (spot.left + spot.right) / 2 - tooltipW / 2;
            arrowDir = "bottom";
            if (top + tooltipH > vh - margin) return null;
            break;
        case "top":
            top = spot.top - tooltipH - TOOLTIP_GAP;
            left = (spot.left + spot.right) / 2 - tooltipW / 2;
            arrowDir = "top";
            if (top < margin) return null;
            break;
        case "right":
            top = (spot.top + spot.bottom) / 2 - tooltipH / 2;
            left = spot.right + TOOLTIP_GAP;
            arrowDir = "right";
            if (left + tooltipW > vw - margin) return null;
            break;
        case "left":
            top = (spot.top + spot.bottom) / 2 - tooltipH / 2;
            left = spot.left - tooltipW - TOOLTIP_GAP;
            arrowDir = "left";
            if (left < margin) return null;
            break;
        default:
            return null;
    }

    // Clamp to viewport
    left = Math.max(margin, Math.min(left, vw - tooltipW - margin));
    top = Math.max(margin, Math.min(top, vh - tooltipH - margin));

    // Final overlap check
    const tooltipRect = { top, left, right: left + tooltipW, bottom: top + tooltipH };
    if (rectsOverlap(tooltipRect, spot)) return null;

    return { top, left, arrowDir };
}

// Check if two rects overlap
function rectsOverlap(a, b) {
    return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
}

// Fallback: use the position with most available space
function fallbackPosition(spot, tooltipW, tooltipH, vw, vh) {
    const spaces = {
        bottom: vh - spot.bottom - TOOLTIP_GAP,
        top: spot.top - TOOLTIP_GAP,
        right: vw - spot.right - TOOLTIP_GAP,
        left: spot.left - TOOLTIP_GAP,
    };

    const best = Object.entries(spaces).sort((a, b) => b[1] - a[1])[0][0];
    const margin = 12;
    let top, left, arrowDir;

    switch (best) {
        case "bottom":
            top = spot.bottom + TOOLTIP_GAP;
            left = (spot.left + spot.right) / 2 - tooltipW / 2;
            arrowDir = "bottom";
            break;
        case "top":
            top = spot.top - tooltipH - TOOLTIP_GAP;
            left = (spot.left + spot.right) / 2 - tooltipW / 2;
            arrowDir = "top";
            break;
        case "right":
            top = (spot.top + spot.bottom) / 2 - tooltipH / 2;
            left = spot.right + TOOLTIP_GAP;
            arrowDir = "right";
            break;
        case "left":
        default:
            top = (spot.top + spot.bottom) / 2 - tooltipH / 2;
            left = spot.left - tooltipW - TOOLTIP_GAP;
            arrowDir = "left";
            break;
    }

    left = Math.max(margin, Math.min(left, vw - tooltipW - margin));
    top = Math.max(margin, Math.min(top, vh - tooltipH - margin));

    return { top, left, arrowDir };
}

export default function OnboardingTour({ onComplete }) {
    const [currentStep, setCurrentStep] = useState(0);
    const [targetRect, setTargetRect] = useState(null);
    const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0, arrowDir: null });
    const [isTransitioning, setIsTransitioning] = useState(true);

    const navigate = useNavigate();
    const location = useLocation();
    const { setModo } = useRecorrido();
    const { t } = useLanguage();
    const tooltipRef = useRef(null);
    const stepRef = useRef(currentStep);
    stepRef.current = currentStep;

    // ─── Definición de los pasos con targets reales (recalcula al cambiar idioma) ───
    const STEPS = useMemo(() => [
        // ═══ FASE 1: HOME ═══
        {
            route: "/",
            target: ".home-hero__title",
            emoji: "🌿",
            title: t('tour.welcome.title'),
            description: t('tour.welcome.desc'),
            preferredPos: "bottom",
        },
        {
            route: "/",
            target: ".navbar__lang-toggle",
            emoji: "🌐",
            title: t('tour.lang_toggle.title'),
            description: t('tour.lang_toggle.desc'),
            preferredPos: "bottom",
        },
        {
            route: "/",
            target: ".hero-btn--primary",
            emoji: "🏺",
            title: t('tour.solo.title'),
            description: t('tour.solo.desc'),
            preferredPos: "bottom",
        },
        {
            route: "/",
            target: ".hero-btn--secondary",
            emoji: "👥",
            title: t('tour.group_home.title'),
            description: t('tour.group_home.desc'),
            preferredPos: "bottom",
        },
        {
            route: "/",
            target: ".hero-btn--community",
            emoji: "💬",
            title: t('tour.community_home.title'),
            description: t('tour.community_home.desc'),
            preferredPos: "bottom",
        },

        // ═══ FASE 2: SELECCIÓN DE ROL (GRUPO) ═══
        {
            route: "/select-role",
            target: ".select-role__title",
            emoji: "👥",
            title: t('tour.select_role.title'),
            description: t('tour.select_role.desc'),
            preferredPos: "bottom",
            modoRequired: "grupo",
        },
        {
            route: "/select-role",
            target: ".role-card",
            emoji: "👑",
            title: t('tour.create_group.title'),
            description: t('tour.create_group.desc'),
            preferredPos: "bottom",
            modoRequired: "grupo",
        },
        {
            route: "/select-role",
            target: ".role-cards > .role-card:nth-child(2)",
            emoji: "🔗",
            title: t('tour.join_group.title'),
            description: t('tour.join_group.desc'),
            preferredPos: "bottom",
            modoRequired: "grupo",
        },

        // ═══ FASE 3: COMUNIDAD ═══
        {
            route: "/comunidad",
            target: ".comunidad-header__title",
            emoji: "💬",
            title: t('tour.community_wall.title'),
            description: t('tour.community_wall.desc'),
            preferredPos: "bottom",
        },
        {
            route: "/comunidad",
            target: "#comunidad-search",
            emoji: "🔍",
            title: t('tour.search.title'),
            description: t('tour.search.desc'),
            preferredPos: "bottom",
        },
        {
            route: "/comunidad",
            target: ".comunidad-form",
            emoji: "✍️",
            title: t('tour.write.title'),
            description: t('tour.write.desc'),
            preferredPos: "right",
        },
        {
            route: "/comunidad",
            target: "#comunidad-submit-btn",
            emoji: "📤",
            title: t('tour.publish.title'),
            description: t('tour.publish.desc'),
            preferredPos: "top",
        },
        {
            route: "/comunidad",
            target: ".comunidad-filters",
            emoji: "📊",
            title: t('tour.filters.title'),
            description: t('tour.filters.desc'),
            preferredPos: "bottom",
        },

        // ═══ NUEVOS: NOTIFICACIONES Y AUTONOMÍA DE AUTOR ═══
        {
            route: "/comunidad",
            target: ".notification-bell",
            emoji: "🔔",
            title: t('tour.notif.title'),
            description: t('tour.notif.desc'),
            preferredPos: "bottom",
        },
        {
            route: "/comunidad",
            target: ".comunidad-form",
            emoji: "✏️",
            title: t('tour.edit.title'),
            description: t('tour.edit.desc'),
            preferredPos: "top",
        },
        {
            route: "/comunidad",
            target: ".comunidad-form",
            emoji: "🗑️",
            title: t('tour.delete.title'),
            description: t('tour.delete.desc'),
            preferredPos: "bottom",
        },

        // ═══ FASE 4: LÍNEA DEL TIEMPO ═══
        {
            route: "/map",
            target: ".map-view__title",
            emoji: "🗺️",
            title: t('tour.timeline.title'),
            description: t('tour.timeline.desc'),
            preferredPos: "bottom",
        },
        {
            route: "/map",
            target: ".event-card",
            emoji: "🏛️",
            title: t('tour.event_card.title'),
            description: t('tour.event_card.desc'),
            preferredPos: "right",
        },

        // ═══ FASE 5: ESCENA 360° ═══
        {
            route: "/event/1",
            target: ".event-scene__visor-container",
            emoji: "🌐",
            title: t('tour.visor.title'),
            description: t('tour.visor.desc'),
            preferredPos: "right",
        },
        {
            route: "/event/1",
            target: ".event-scene__aruma-panel",
            emoji: "🎙️",
            title: t('tour.aruma.title'),
            description: t('tour.aruma.desc'),
            preferredPos: "left",
        },
        {
            route: "/event/1",
            target: ".narrator-qa",
            emoji: "❓",
            title: t('tour.ask_aruma.title'),
            description: t('tour.ask_aruma.desc'),
            preferredPos: "top",
        },

        // ═══ FASE 6: CIERRE ═══
        {
            route: "/",
            target: null,
            emoji: "🚀",
            title: t('tour.final.title'),
            description: t('tour.final.desc'),
            preferredPos: "center",
        },
    ], [t]); // Se recalcula cuando cambia el idioma

    const step = STEPS[currentStep];
    const isFirst = currentStep === 0;
    const isLast = currentStep === STEPS.length - 1;
    const isFinalStep = step.target === null;

    // ─── Lock body scroll ───
    useEffect(() => {
        document.body.style.overflow = "hidden";
        return () => { document.body.style.overflow = ""; };
    }, []);

    // ─── Find and highlight target ───
    const findTarget = useCallback(() => {
        const s = STEPS[stepRef.current];
        if (!s) return;
        if (!s.target) {
            setTargetRect(null);
            setIsTransitioning(false);
            return;
        }

        const el = document.querySelector(s.target);
        if (!el) {
            // Target not found, skip to next
            if (stepRef.current < STEPS.length - 1) {
                setCurrentStep((prev) => prev + 1);
            } else {
                setIsTransitioning(false);
            }
            return;
        }

        // Scroll element into view
        el.scrollIntoView({ behavior: "smooth", block: "center" });

        // Wait for scroll, then measure
        setTimeout(() => {
            const rect = el.getBoundingClientRect();
            setTargetRect(rect);
            setIsTransitioning(false);

            // Calculate tooltip position
            if (tooltipRef.current) {
                const tRect = tooltipRef.current.getBoundingClientRect();
                setTooltipPos(calcTooltipPos(rect, s.preferredPos, tRect.width, tRect.height));
            } else {
                // Estimate tooltip size
                setTooltipPos(calcTooltipPos(rect, s.preferredPos, 360, 300));
            }
        }, 350);
    }, [STEPS]);

    // ─── Recalc tooltip position after render ───
    useEffect(() => {
        if (!targetRect || !tooltipRef.current) return;
        const tRect = tooltipRef.current.getBoundingClientRect();
        const newPos = calcTooltipPos(targetRect, step.preferredPos, tRect.width, tRect.height);
        setTooltipPos(newPos);
    }, [targetRect, step.preferredPos]);

    // ─── Navigate + find target on step change ───
    useEffect(() => {
        setIsTransitioning(true);

        const needsNav = location.pathname !== step.route;

        // Set correct modo for the target route
        if (step.modoRequired === "grupo") {
            setModo("grupo");
        } else if (step.route === "/map" || step.route.startsWith("/event/")) {
            setModo("solo");
        }

        if (needsNav) {
            navigate(step.route);
            setTimeout(findTarget, NAV_DELAY);
        } else {
            setTimeout(findTarget, 200);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentStep]);

    // ─── Recalc on window resize ───
    useEffect(() => {
        const handleResize = () => {
            if (!step.target) return;
            const el = document.querySelector(step.target);
            if (el) {
                const rect = el.getBoundingClientRect();
                setTargetRect(rect);
            }
        };
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [step.target]);

    // ─── Navigation helpers ───
    const goNext = useCallback(() => {
        if (isLast) {
            handleComplete();
        } else {
            setCurrentStep((s) => s + 1);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLast]);

    const goPrev = useCallback(() => {
        if (!isFirst) setCurrentStep((s) => s - 1);
    }, [isFirst]);

    const handleComplete = useCallback(() => {
        // Reset modo and navigate home
        setModo(null);
        navigate("/");
        onComplete?.();
    }, [onComplete, navigate, setModo]);

    // ─── Keyboard navigation ───
    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === "ArrowRight" || e.key === "Enter") goNext();
            else if (e.key === "ArrowLeft") goPrev();
            else if (e.key === "Escape") handleComplete();
        };
        document.addEventListener("keydown", handleKey);
        return () => document.removeEventListener("keydown", handleKey);
    }, [goNext, goPrev, handleComplete]);

    // ─── Final step: centered modal ───
    if (isFinalStep) {
        return (
            <div
                className="tour-final-overlay"
                role="dialog"
                aria-modal="true"
                aria-label={t('tour.final.title')}
                onClick={handleComplete}
            >
                <motion.div
                    className="tour-final-card"
                    onClick={(e) => e.stopPropagation()}
                    initial={{ opacity: 0, y: 20, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                >
                    <span className="tour-badge">
                        {t('tour.step_counter', { n: currentStep + 1, total: STEPS.length })}
                    </span>
                    <span className="tour-final-emoji">{step.emoji}</span>
                    <h2 className="tour-title">{step.title}</h2>
                    <hr className="tour-accent" />
                    <p className="tour-description">{step.description}</p>

                    <div className="tour-dots">
                        {STEPS.map((_, idx) => (
                            <button
                                key={idx}
                                className={`tour-dot${idx === currentStep ? " tour-dot--active" : ""}`}
                                onClick={() => setCurrentStep(idx)}
                                aria-label={t('tour.step_counter', { n: idx + 1, total: STEPS.length })}
                            />
                        ))}
                    </div>

                    <div className="tour-actions">
                        <button className="tour-btn tour-btn--prev" onClick={goPrev}>
                            <ChevronLeft size={14} /> {t('tour.prev')}
                        </button>
                        <button className="tour-btn tour-btn--finish" onClick={handleComplete}>
                            <Rocket size={14} /> {t('tour.start')}
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

    // ─── Normal step: spotlight + tooltip ───
    return (
        <div
            className="tour-overlay"
            role="dialog"
            aria-modal="true"
            aria-label={t('tour.welcome.title')}
            onClick={handleComplete}
        >
            {/* Spotlight */}
            {targetRect && !isTransitioning && (
                <div
                    className="tour-spotlight"
                    style={{
                        top: targetRect.top - SPOT_PAD,
                        left: targetRect.left - SPOT_PAD,
                        width: targetRect.width + SPOT_PAD * 2,
                        height: targetRect.height + SPOT_PAD * 2,
                    }}
                />
            )}

            {/* Transitioning overlay (full dark while moving) */}
            {isTransitioning && (
                <div
                    style={{
                        position: "fixed",
                        inset: 0,
                        background: "rgba(0,0,0,0.55)",
                        zIndex: 10001,
                    }}
                />
            )}

            {/* Tooltip */}
            {!isTransitioning && (
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentStep}
                        ref={tooltipRef}
                        className="tour-tooltip"
                        style={{ top: tooltipPos.top, left: tooltipPos.left }}
                        onClick={(e) => e.stopPropagation()}
                        initial={{ opacity: 0, y: 10, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.97 }}
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        aria-live="polite"
                    >
                        {/* Arrow */}
                        {tooltipPos.arrowDir && (
                            <div className={`tour-tooltip__arrow tour-tooltip__arrow--${tooltipPos.arrowDir}`} />
                        )}

                        {/* Skip */}
                        <button className="tour-skip" onClick={handleComplete} aria-label={t('tour.skip')}>
                            <X size={12} /> {t('tour.skip')}
                        </button>

                        {/* Badge */}
                        <span className="tour-badge">
                            {t('tour.step_counter', { n: currentStep + 1, total: STEPS.length })}
                        </span>

                        {/* Content */}
                        <span className="tour-emoji">{step.emoji}</span>
                        <h2 className="tour-title">{step.title}</h2>
                        <hr className="tour-accent" />
                        <p className="tour-description">{step.description}</p>

                        {/* Dots */}
                        <div className="tour-dots">
                            {STEPS.map((_, idx) => (
                                <button
                                    key={idx}
                                    className={`tour-dot${idx === currentStep ? " tour-dot--active" : ""}`}
                                    onClick={() => setCurrentStep(idx)}
                                    aria-label={t('tour.step_counter', { n: idx + 1, total: STEPS.length })}
                                />
                            ))}
                        </div>

                        {/* Buttons */}
                        <div className="tour-actions">
                            {!isFirst && (
                                <button className="tour-btn tour-btn--prev" onClick={goPrev}>
                                    <ChevronLeft size={14} /> {t('tour.prev')}
                                </button>
                            )}
                            <button className="tour-btn tour-btn--next" onClick={goNext}>
                                {t('tour.next')} <ChevronRight size={14} />
                            </button>
                        </div>
                    </motion.div>
                </AnimatePresence>
            )}
        </div>
    );
}
