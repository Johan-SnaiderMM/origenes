import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../utils/api";
import { useLanguage } from "../context/LanguageContext";
import Navbar from "../components/Navbar";
import "../styles/adminMetrics.css";

const ADMIN_EMAILS = [
    "admin3@example.com",
    "admin1@example.com",
    "admin2@example.com",
    "admin4@example.com",
    "admin5@example.com",
    "admin6@example.com",
];

export default function AdminMetrics() {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const userEmail = (localStorage.getItem("userEmail") || "").trim().toLowerCase();
    const isAdmin = ADMIN_EMAILS.includes(userEmail);
    const [metrics, setMetrics] = useState(null);
    const [audit, setAudit] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAdmin) { navigate("/"); return; }

        const token = localStorage.getItem("authToken");
        if (!token) { navigate("/login"); return; }

        const fetchData = async () => {
            try {
                const [mRes, aRes] = await Promise.all([
                    apiFetch(`/api/comunidad/admin/metrics`),
                    apiFetch(`/api/comunidad/admin/audit`),
                ]);

                // Token expirado o inválido → redirigir al login
                if (mRes.status === 401 || mRes.status === 403) {
                    localStorage.removeItem("authToken");
                    navigate("/login");
                    return;
                }

                if (mRes.ok) setMetrics(await mRes.json());
                if (aRes.ok) setAudit(await aRes.json());
            } catch (err) {
                console.error("[Metrics] Error:", err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [isAdmin, navigate]);

    if (!isAdmin) return null;

    const statCards = metrics ? [
        { label: t('admin_metrics.users'), value: metrics.totalUsers, emoji: "👥", color: "#3b82f6" },
        { label: t('admin_metrics.posts'), value: metrics.totalPosts, emoji: "📝", color: "#10b981" },
        { label: t('admin_metrics.comments'), value: metrics.totalComments, emoji: "💬", color: "#f59e0b" },
        { label: t('admin_metrics.reports'), value: metrics.totalReports, emoji: "🚨", color: "#ef4444" },
        { label: t('admin_metrics.groups'), value: metrics.activeGroups, emoji: "🌐", color: "#8b5cf6" },
    ] : [];

    const maxBar = metrics?.postsLast7Days?.length
        ? Math.max(...metrics.postsLast7Days.map(d => d.total), 1)
        : 1;

    const actionLabels = {
        toggle_visibility: t('admin_metrics.action_visibility'),
        delete: t('admin_metrics.action_delete'),
        clear_reports: t('admin_metrics.action_clear'),
    };

    return (
        <div className="admin-metrics">
            <Navbar onBack={() => navigate("/comunidad")} backLabel={t('admin_mod.back_community')} />

            <main className="admin-metrics__main">
                <h1 className="admin-metrics__title">{t('admin_metrics.title')}</h1>
                <p className="admin-metrics__subtitle">
                    {t('admin_metrics.subtitle')}
                </p>

                {loading ? (
                    <div className="admin-metrics__loading">{t('admin_metrics.loading')}</div>
                ) : (
                    <>
                        {/* Stat Cards */}
                        <div className="admin-metrics__cards">
                            {statCards.map((s) => (
                                <div key={s.label} className="metric-card" style={{ borderColor: s.color }}>
                                    <span className="metric-card__emoji">{s.emoji}</span>
                                    <span className="metric-card__value">{s.value}</span>
                                    <span className="metric-card__label">{s.label}</span>
                                </div>
                            ))}
                        </div>

                        {/* Bar Chart: Posts last 7 days */}
                        {metrics?.postsLast7Days?.length > 0 && (
                            <section className="admin-metrics__section">
                                <h2 className="admin-metrics__section-title">{t('admin_metrics.chart_title')}</h2>
                                <div className="bar-chart">
                                    {metrics.postsLast7Days.map((d) => (
                                        <div key={d.dia} className="bar-chart__item">
                                            <div
                                                className="bar-chart__bar"
                                                style={{ height: `${(d.total / maxBar) * 100}%` }}
                                            >
                                                <span className="bar-chart__value">{d.total}</span>
                                            </div>
                                            <span className="bar-chart__label">
                                                {new Date(d.dia + "T12:00:00").toLocaleDateString("es-CO", { day: "2-digit", month: "short" })}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Audit Log */}
                        {audit.length > 0 && (
                            <section className="admin-metrics__section">
                                <h2 className="admin-metrics__section-title">{t('admin_metrics.audit_title')}</h2>
                                <div className="audit-table-wrap">
                                    <table className="audit-table">
                                        <thead>
                                            <tr>
                                                <th>{t('admin_metrics.th_admin')}</th>
                                                <th>{t('admin_metrics.th_action')}</th>
                                                <th>{t('admin_metrics.th_type')}</th>
                                                <th>{t('admin_metrics.th_id')}</th>
                                                <th>{t('admin_metrics.th_date')}</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {audit.slice(0, 20).map((a) => (
                                                <tr key={a.id}>
                                                    <td>{a.admin_email?.split("@")[0]}</td>
                                                    <td>{actionLabels[a.action] || a.action}</td>
                                                    <td>{a.target_type || "—"}</td>
                                                    <td>{a.target_id || "—"}</td>
                                                    <td>{a.created_at ? new Date(a.created_at).toLocaleString("es-CO", { dateStyle: "short", timeStyle: "short" }) : "—"}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </section>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}
