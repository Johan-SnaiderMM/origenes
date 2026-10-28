// ============================================================
// 🎭 GroupReactions — Reacciones emoji en modo grupo
// Se muestra en EventScene cuando modo === "grupo"
// ============================================================
import { useState, useEffect, useRef, useCallback } from "react";
import { useRecorrido } from "../context/useRecorrido";
import { apiFetch } from "../utils/api";
import { useLanguage } from "../context/LanguageContext";
import "../styles/groupReactions.css";

const EMOJIS = ["🤯", "❤️", "🤔", "👏", "😂", "🔥"];

export default function GroupReactions() {
    const { modo, groupId } = useRecorrido();
    const { t } = useLanguage();
    const [floatingEmojis, setFloatingEmojis] = useState([]);
    const lastPollRef = useRef(new Date().toISOString());
    const userEmail = (localStorage.getItem("userEmail") || "").trim().toLowerCase();
    const idCounter = useRef(0);

    const isActive = modo === "grupo" && groupId;

    // ── Send reaction ──
    const sendReaction = useCallback(async (emoji) => {
        if (!isActive || !userEmail) return;

        // Immediate local animation
        const id = ++idCounter.current;
        setFloatingEmojis((prev) => [...prev, { id, emoji, x: Math.random() * 80 + 10 }]);
        setTimeout(() => {
            setFloatingEmojis((prev) => prev.filter((e) => e.id !== id));
        }, 2000);

        try {
            await apiFetch(`/api/groups/${groupId}/reactions`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ emoji }),
            });
        } catch (err) {
            console.warn("[Reactions] Error:", err.message);
        }
    }, [isActive, groupId, userEmail]);

    // ── Poll for other people's reactions ──
    useEffect(() => {
        if (!isActive) return;

        const poll = async () => {
            try {
                const res = await apiFetch(
                    `/api/groups/${groupId}/reactions?since=${encodeURIComponent(lastPollRef.current)}`
                );
                if (!res.ok) return;

                const reactions = await res.json();
                if (reactions.length > 0) {
                    lastPollRef.current = new Date().toISOString();

                    // Show others' reactions (filter out own)
                    const others = reactions.filter((r) => r.user_email !== userEmail);
                    for (const r of others) {
                        const id = ++idCounter.current;
                        setFloatingEmojis((prev) => [
                            ...prev,
                            { id, emoji: r.emoji, x: Math.random() * 80 + 10 },
                        ]);
                        setTimeout(() => {
                            setFloatingEmojis((prev) => prev.filter((e) => e.id !== id));
                        }, 2000);
                    }
                }
            } catch (err) {
                console.warn("[Reactions] Poll error:", err.message);
            }
        };

        const interval = setInterval(poll, 2500);
        return () => clearInterval(interval);
    }, [isActive, groupId, userEmail]);

    if (!isActive) return null;

    return (
        <>
            {/* Floating emojis */}
            <div className="group-reactions__floating" aria-hidden="true">
                {floatingEmojis.map((e) => (
                    <span
                        key={e.id}
                        className="group-reactions__bubble"
                        style={{ left: `${e.x}%` }}
                    >
                        {e.emoji}
                    </span>
                ))}
            </div>

            {/* Reaction bar */}
            <div className="group-reactions__bar">
                {EMOJIS.map((emoji) => (
                    <button
                        key={emoji}
                        className="group-reactions__btn"
                        onClick={() => sendReaction(emoji)}
                        aria-label={t('reactions.react_with').replace('{emoji}', emoji)}
                    >
                        {emoji}
                    </button>
                ))}
            </div>
        </>
    );
}
