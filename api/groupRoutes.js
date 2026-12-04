// api/groupRoutes.js
// =====================================================
// 🌐 EXPLORACIÓN EN GRUPO — REST Polling (Serverless-compatible)
// El líder escribe su estado en Turso vía PATCH.
// Los seguidores lo leen vía GET cada ~2 segundos.
// =====================================================
import { Router } from "express";
import { sinCorreo } from "../utils/privacidad.js";

export default function groupRoutes(db, verificarToken) {
    const router = Router();

    // Todo el recorrido en grupo requiere sesión; los invitados no lo tienen disponible.
    router.use(verificarToken);

    // Mover o cerrar un grupo es solo de quien lo creó
    async function soloLider(req, res, next) {
        try {
            const result = await db.execute({
                sql: "SELECT leader_id FROM groups WHERE id = ?",
                args: [req.params.groupId],
            });
            const lider = result.rows[0]?.leader_id;
            if (lider == null || Number(lider) !== Number(req.user.id)) {
                return res.status(403).json({ error: "Solo el líder del grupo puede hacer esto." });
            }
            next();
        } catch (err) {
            console.error("[Groups] Error al comprobar líder:", err.message);
            res.status(500).json({ error: "Error al comprobar el líder." });
        }
    }

    // ── POST / — Crear grupo (líder) ──
    router.post("/", async (req, res) => {
        try {
            const { groupId } = req.body;
            if (!groupId) return res.status(400).json({ error: "groupId requerido." });

            // Upsert: crear, o reutilizar el código si el grupo está cerrado, es propio o quedó abierto hace más de un día
            const creado = await db.execute({
                sql: `INSERT INTO groups (id, leader_id, is_active, current_moment_id, current_scene_index, current_subtitle, created_at)
                      VALUES (?, ?, 1, NULL, 0, '', CURRENT_TIMESTAMP)
                      ON CONFLICT(id) DO UPDATE SET leader_id = excluded.leader_id, is_active = 1, current_moment_id = NULL, current_scene_index = 0, current_subtitle = '', created_at = CURRENT_TIMESTAMP
                      WHERE groups.is_active = 0 OR groups.leader_id = excluded.leader_id OR groups.created_at < datetime('now', '-1 day')`,
                args: [groupId, req.user.id],
            });
            if (creado.rowsAffected === 0) return res.status(409).json({ error: "Ese código ya está en uso." });

            console.log(`[Groups] ✅ Grupo creado/reactivado: ${groupId}`);
            res.status(201).json({ groupId, active: true });
        } catch (err) {
            console.error("[Groups] Error al crear grupo:", err.message);
            res.status(500).json({ error: "Error al crear grupo." });
        }
    });

    // ── GET /:groupId/check-leader — Verificar si grupo existe y está activo ──
    router.get("/:groupId/check-leader", async (req, res) => {
        try {
            const result = await db.execute({
                sql: "SELECT id, is_active FROM groups WHERE id = ? AND is_active = 1",
                args: [req.params.groupId],
            });
            const group = result.rows.length > 0 ? result.rows[0] : null;
            res.json({ active: !!group });
        } catch (err) {
            console.error("[Groups] Error check-leader:", err.message);
            res.json({ active: false });
        }
    });

    // ── GET /:groupId/state — Leer estado actual (seguidores hacen polling) ──
    router.get("/:groupId/state", async (req, res) => {
        try {
            const result = await db.execute({
                sql: "SELECT current_moment_id, current_scene_index, current_subtitle, is_active FROM groups WHERE id = ?",
                args: [req.params.groupId],
            });
            const group = result.rows.length > 0 ? result.rows[0] : null;

            if (!group) return res.status(404).json({ error: "Grupo no encontrado." });

            res.json({
                momentId: group.current_moment_id,
                sceneIndex: group.current_scene_index ?? 0,
                subtitle: group.current_subtitle || "",
                active: !!group.is_active,
            });
        } catch (err) {
            console.error("[Groups] Error get state:", err.message);
            res.status(500).json({ error: "Error al obtener estado." });
        }
    });

    // ── PATCH /:groupId/state — Actualizar estado (solo líder) ──
    router.patch("/:groupId/state", soloLider, async (req, res) => {
        try {
            const { momentId, sceneIndex, subtitle } = req.body;
            const updates = [];
            const args = [];

            if (momentId !== undefined) {
                updates.push("current_moment_id = ?");
                args.push(momentId);
            }
            if (sceneIndex !== undefined) {
                updates.push("current_scene_index = ?");
                args.push(sceneIndex);
            }
            if (subtitle !== undefined) {
                updates.push("current_subtitle = ?");
                args.push(subtitle);
            }

            if (updates.length === 0) return res.status(400).json({ error: "Nada que actualizar." });

            args.push(req.params.groupId);
            await db.execute({
                sql: `UPDATE groups SET ${updates.join(", ")} WHERE id = ? AND is_active = 1`,
                args,
            });

            res.json({ ok: true });
        } catch (err) {
            console.error("[Groups] Error update state:", err.message);
            res.status(500).json({ error: "Error al actualizar estado." });
        }
    });

    // ── DELETE /:groupId — Cerrar grupo (líder) ──
    router.delete("/:groupId", soloLider, async (req, res) => {
        try {
            // Limpiar miembros del grupo antes de desactivar
            await db.execute({
                sql: "DELETE FROM group_members WHERE group_id = ?",
                args: [req.params.groupId],
            });

            await db.execute({
                sql: "UPDATE groups SET is_active = 0 WHERE id = ?",
                args: [req.params.groupId],
            });
            console.log(`[Groups] 🔒 Grupo cerrado: ${req.params.groupId}`);
            res.json({ ok: true });
        } catch (err) {
            console.error("[Groups] Error close group:", err.message);
            res.status(500).json({ error: "Error al cerrar grupo." });
        }
    });

    // ── POST /:groupId/join — Registrar/actualizar heartbeat de un miembro ──
    router.post("/:groupId/join", async (req, res) => {
        try {
            const userEmail = req.user.email;

            // Upsert: registrar nuevo miembro o actualizar heartbeat
            await db.execute({
                sql: `INSERT INTO group_members (group_id, user_email, last_heartbeat)
                      VALUES (?, ?, datetime('now'))
                      ON CONFLICT(group_id, user_email) DO UPDATE SET last_heartbeat = datetime('now')`,
                args: [req.params.groupId, userEmail],
            });

            // Contar miembros activos (heartbeat en los últimos 30 segundos)
            const countResult = await db.execute({
                sql: `SELECT COUNT(*) as total FROM group_members
                      WHERE group_id = ? AND last_heartbeat > datetime('now', '-30 seconds')`,
                args: [req.params.groupId],
            });

            const total = countResult.rows[0]?.total ?? 1;
            console.log(`[Groups] 💓 Heartbeat: ${userEmail} → ${req.params.groupId} (${total} activos)`);
            res.json({ ok: true, participants: Number(total) });
        } catch (err) {
            console.error("[Groups] Error join:", err.message);
            res.status(500).json({ error: "Error al registrar miembro." });
        }
    });

    // ── GET /:groupId/participants — Obtener conteo de participantes activos ──
    router.get("/:groupId/participants", async (req, res) => {
        try {
            const result = await db.execute({
                sql: `SELECT COUNT(*) as total FROM group_members
                      WHERE group_id = ? AND last_heartbeat > datetime('now', '-30 seconds')`,
                args: [req.params.groupId],
            });

            res.json({ participants: Number(result.rows[0]?.total ?? 0) });
        } catch (err) {
            console.error("[Groups] Error participants:", err.message);
            res.status(500).json({ error: "Error al contar participantes." });
        }
    });

    // ── POST /:groupId/reactions — Enviar reacción ──
    const ALLOWED_EMOJIS = ["🤯", "❤️", "🤔", "👏", "😂", "🔥"];

    router.post("/:groupId/reactions", async (req, res) => {
        try {
            const userEmail = req.user.email;
            const { emoji } = req.body || {};
            if (!emoji) return res.status(400).json({ error: "emoji requerido." });
            if (!ALLOWED_EMOJIS.includes(emoji)) return res.status(400).json({ error: "Emoji no permitido." });

            await db.execute({
                sql: "INSERT INTO group_reactions (group_id, user_email, emoji) VALUES (?, ?, ?)",
                args: [req.params.groupId, userEmail.trim().toLowerCase(), emoji],
            });

            res.status(201).json({ ok: true });
        } catch (err) {
            console.error("[Groups] Reaction error:", err.message);
            res.status(500).json({ error: "Error al enviar reacción." });
        }
    });

    // ── GET /:groupId/reactions — Reacciones de los últimos 10 segundos ──
    // La ventana usa el reloj de la base; el navegador descarta por id las que ya mostró.
    router.get("/:groupId/reactions", async (req, res) => {
        try {
            const result = await db.execute({
                sql: `SELECT id, user_email, emoji, created_at FROM group_reactions
                      WHERE group_id = ? AND created_at > datetime('now', '-10 seconds')
                      ORDER BY created_at DESC LIMIT 50`,
                args: [req.params.groupId],
            });

            res.json(result.rows.map((fila) => sinCorreo(fila, req.user.email)));
        } catch (err) {
            console.error("[Groups] Get reactions error:", err.message);
            res.status(500).json({ error: "Error al obtener reacciones." });
        }
    });

    return router;
}
