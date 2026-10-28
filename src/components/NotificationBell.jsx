// ============================================================
// 🔔 NotificationBell — Badge + dropdown de notificaciones
// Se integra dentro del Navbar
// ============================================================
import { useState, useEffect, useRef, useCallback } from "react";
import { apiFetch } from "../utils/api";
import { useLanguage } from "../context/LanguageContext";
import "../styles/notificationBell.css";

export default function NotificationBell() {
    const [unreadCount, setUnreadCount] = useState(0);
    const [notifications, setNotifications] = useState([]);
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef(null);
    const { t, lang } = useLanguage();

    // Leer email de forma reactiva desde localStorage
    const [email, setEmail] = useState(() =>
        (localStorage.getItem("userEmail") || "").trim().toLowerCase()
    );

    // Detectar cambios en localStorage (login / logout en la misma pestaña)
    useEffect(() => {
        const syncEmail = () => {
            setEmail((localStorage.getItem("userEmail") || "").trim().toLowerCase());
        };
        window.addEventListener("storage", syncEmail);
        // También sincronizar cada 5s por si cambia desde el mismo contexto
        const poll = setInterval(syncEmail, 5000);
        return () => { window.removeEventListener("storage", syncEmail); clearInterval(poll); };
    }, []);

    const fetchNotifications = useCallback(async () => {
        if (!email) return;
        const token = localStorage.getItem("authToken");
        if (!token) return;
        try {
            const res = await apiFetch(`/api/comunidad/notifications`);
            if (res.status === 401 || res.status === 403) return; // token expirado, silenciar
            if (res.ok) {
                const data = await res.json();
                setUnreadCount(data.unreadCount || 0);
                setNotifications(data.notifications || []);
            }
        } catch (err) {
            console.warn("[Notif] Error:", err.message);
        }
    }, [email]);

    // Poll every 30s
    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, [fetchNotifications]);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClick = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    const markAllRead = async () => {
        try {
            await apiFetch("/api/comunidad/notifications/read-all", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({}),
            });
            setUnreadCount(0);
            setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
        } catch (err) {
            console.warn("[Notif] Mark read error:", err.message);
        }
    };

    const handleToggle = () => {
        setOpen((prev) => !prev);
        if (!open && unreadCount > 0) {
            markAllRead();
        }
    };

    if (!email) return null;

    const emojiMap = { like: "❤️", comment: "💬" };

    return (
        <div className="notif-bell notification-bell" ref={dropdownRef}>
            <button
                className="notif-bell__btn"
                onClick={handleToggle}
                aria-label={`Notificaciones${unreadCount > 0 ? ` (${unreadCount} nuevas)` : ""}`}
            >
                🔔
                {unreadCount > 0 && (
                    <span className="notif-bell__badge">{unreadCount > 9 ? "9+" : unreadCount}</span>
                )}
            </button>

            {open && (
                <div className="notif-bell__dropdown">
                    <div className="notif-bell__header">
                        <span>{t("notif.title")}</span>
                    </div>

                    {notifications.length === 0 ? (
                        <div className="notif-bell__empty">{t("notif.empty")}</div>
                    ) : (
                        <ul className="notif-bell__list">
                            {notifications.slice(0, 10).map((n) => (
                                <li
                                    key={n.id}
                                    className={`notif-bell__item${n.is_read ? "" : " notif-bell__item--unread"}`}
                                >
                                    <span className="notif-bell__item-emoji">{emojiMap[n.tipo] || "📌"}</span>
                                    <div className="notif-bell__item-body">
                                        <span className="notif-bell__item-msg">{n.message}</span>
                                        <span className="notif-bell__item-time">
                                            {n.created_at
                                                ? new Date(n.created_at).toLocaleString(lang === 'en' ? 'en-US' : 'es-CO', { dateStyle: "short", timeStyle: "short" })
                                                : ""}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}
