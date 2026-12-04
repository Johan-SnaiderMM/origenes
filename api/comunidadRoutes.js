// =====================================================
// 💬 comunidadRoutes.js — Endpoints del Muro de Comunidad
// Factory pattern: recibe instancia `db` de @libsql/client (Turso)
// Features: RBAC admin, pivot likes, moderación, búsqueda
// =====================================================
import { Router } from "express";
import { sinCorreo } from "../utils/privacidad.js";

// ── Matriz de Administradores ──
const ADMIN_EMAILS = [
    'admin1@example.com',
    'admin2@example.com',
    'admin3@example.com',
    'admin4@example.com',
    'admin5@example.com',
    'admin6@example.com',
];

function isAdmin(email) {
    return email && ADMIN_EMAILS.includes(email.toLowerCase().trim());
}

export default function comunidadRoutes(db, verificarToken, tokenOpcional) {
    const router = Router();

    // ── Audit log helper ──
    async function logAction(adminEmail, action, targetType, targetId, details) {
        await db.execute({
            sql: "INSERT INTO audit_log (admin_email, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)",
            args: [adminEmail, action, targetType || null, targetId || null, details || null],
        }).catch(err => console.warn("[Audit] Error:", err.message));
    }

    // ─────────────────────────────────────────────────
    // GET /api/comunidad?sort=&q=&userEmail=
    // ─────────────────────────────────────────────────
    router.get("/", tokenOpcional, async (req, res) => {
        try {
            const sort = req.query.sort || "recent";
            const q = req.query.q?.trim() || "";
            const userEmail = req.user?.email || "";
            const admin = isAdmin(userEmail);

            let sql = "SELECT * FROM aportes_comunidad";
            const params = [];
            const conditions = [];

            if (!admin) conditions.push("estado = 'visible'");
            if (q) {
                conditions.push("(texto_relato LIKE ? OR autor LIKE ?)");
                params.push(`%${q}%`, `%${q}%`);
            }

            if (conditions.length) sql += " WHERE " + conditions.join(" AND ");
            sql += sort === "relevance" ? " ORDER BY likes DESC, fecha_creacion DESC" : " ORDER BY fecha_creacion DESC";

            const result = await db.execute({ sql, args: params });
            const rows = result.rows;

            const postsWithMeta = [];
            for (const post of rows) {
                const countSql = admin
                    ? "SELECT COUNT(*) as count FROM comentarios_comunidad WHERE post_id = ?"
                    : "SELECT COUNT(*) as count FROM comentarios_comunidad WHERE post_id = ? AND estado = 'visible'";

                const likesResult = await db.execute({ sql: "SELECT COUNT(*) as count FROM likes_posts WHERE post_id = ?", args: [post.id] });
                const commentResult = await db.execute({ sql: countSql, args: [post.id] });

                let userHasLiked = false;
                if (userEmail) {
                    const likeCheck = await db.execute({ sql: "SELECT 1 FROM likes_posts WHERE post_id = ? AND user_email = ?", args: [post.id, userEmail] });
                    userHasLiked = likeCheck.rows.length > 0;
                }

                postsWithMeta.push({
                    ...sinCorreo(post, userEmail),
                    likes: likesResult.rows[0].count,
                    comment_count: commentResult.rows[0].count,
                    user_has_liked: userHasLiked,
                });
            }

            res.json(postsWithMeta);
        } catch (err) {
            console.error("[Comunidad] GET error:", err.message);
            res.status(500).json({ error: "Error al obtener los aportes." });
        }
    });

    // ─────────────────────────────────────────────────
    // POST /api/comunidad
    // ─────────────────────────────────────────────────
    router.post("/", verificarToken, async (req, res) => {
        try {
            const { autor, texto_relato, imagen_url } = req.body;
            if (!texto_relato?.trim()) return res.status(400).json({ error: "El relato es obligatorio." });
            if (texto_relato.length > 55555) return res.status(400).json({ error: "El relato excede el límite." });

            const emailToSave = req.user.email;

            const result = await db.execute({
                sql: "INSERT INTO aportes_comunidad (autor, texto_relato, imagen_url, user_email) VALUES (?, ?, ?, ?)",
                args: [autor?.trim() || "Anónimo", texto_relato.trim(), imagen_url || null, emailToSave],
            });

            res.status(201).json({
                id: Number(result.lastInsertRowid), autor: autor?.trim() || "Anónimo",
                texto_relato: texto_relato.trim(), imagen_url: imagen_url || null,
                likes: 0, comment_count: 0, estado: "visible", es_propio: true,
                user_has_liked: false, fecha_creacion: new Date().toISOString(),
            });
        } catch (err) {
            console.error("[Comunidad] POST error:", err.message);
            res.status(500).json({ error: "Error al crear el aporte." });
        }
    });

    // ─────────────────────────────────────────────────
    // PATCH /api/comunidad/:id/like  (Toggle)
    // Body or query: { userEmail }
    // ─────────────────────────────────────────────────
    router.patch("/:id/like", verificarToken, async (req, res) => {
        try {
            const { id } = req.params;
            const userEmail = req.user.email;
            if (!userEmail) return res.status(400).json({ error: "Se requiere un usuario autenticado para dar like." });

            const checkResult = await db.execute({ sql: "SELECT 1 FROM likes_posts WHERE post_id = ? AND user_email = ?", args: [id, userEmail] });
            const existing = checkResult.rows.length > 0;

            if (existing) {
                await db.execute({ sql: "DELETE FROM likes_posts WHERE post_id = ? AND user_email = ?", args: [id, userEmail] });
            } else {
                await db.execute({ sql: "INSERT INTO likes_posts (post_id, user_email) VALUES (?, ?)", args: [id, userEmail] });
            }

            // Sync likes count
            await db.execute({ sql: "UPDATE aportes_comunidad SET likes = (SELECT COUNT(*) FROM likes_posts WHERE post_id = ?) WHERE id = ?", args: [id, id] });

            const countResult = await db.execute({ sql: "SELECT COUNT(*) as count FROM likes_posts WHERE post_id = ?", args: [id] });

            // 🔔 Notification: like on post (only if not self-like)
            if (!existing) {
                const postResult = await db.execute({ sql: "SELECT user_email FROM aportes_comunidad WHERE id = ?", args: [id] });
                const postUserEmail = postResult.rows[0]?.user_email;
                if (postUserEmail && postUserEmail !== userEmail) {
                    db.execute({
                        sql: "INSERT INTO notifications (user_email, tipo, message, related_post_id) VALUES (?, ?, ?, ?)",
                        args: [postUserEmail, "like", `A alguien le gustó tu relato ❤️`, Number(id)],
                    }).catch(e => console.warn("[Notif]", e.message));
                }
            }

            res.json({ likes: countResult.rows[0].count, user_has_liked: !existing });
        } catch (err) {
            console.error("[Comunidad] PATCH like error:", err.message);
            res.status(500).json({ error: "Error al procesar like." });
        }
    });

    // ─────────────────────────────────────────────────
    // GET /api/comunidad/:id/comentarios?userEmail=
    // ─────────────────────────────────────────────────
    router.get("/:id/comentarios", tokenOpcional, async (req, res) => {
        try {
            const { id } = req.params;
            const userEmail = req.user?.email || "";
            const admin = isAdmin(userEmail);

            const sql = admin
                ? "SELECT * FROM comentarios_comunidad WHERE post_id = ? ORDER BY fecha_creacion ASC"
                : "SELECT * FROM comentarios_comunidad WHERE post_id = ? AND estado = 'visible' ORDER BY fecha_creacion ASC";

            const result = await db.execute({ sql, args: [id] });
            const rows = result.rows;

            const withMeta = [];
            for (const c of rows) {
                const likesResult = await db.execute({ sql: "SELECT COUNT(*) as count FROM likes_comentarios WHERE comentario_id = ?", args: [c.id] });

                let userHasLiked = false;
                if (userEmail) {
                    const likeCheck = await db.execute({ sql: "SELECT 1 FROM likes_comentarios WHERE comentario_id = ? AND user_email = ?", args: [c.id, userEmail] });
                    userHasLiked = likeCheck.rows.length > 0;
                }

                withMeta.push({
                    ...sinCorreo(c, userEmail),
                    likes: likesResult.rows[0].count,
                    user_has_liked: userHasLiked,
                });
            }

            res.json(withMeta);
        } catch (err) {
            console.error("[Comunidad] GET comentarios error:", err.message);
            res.status(500).json({ error: "Error al obtener comentarios." });
        }
    });

    // ─────────────────────────────────────────────────
    // POST /api/comunidad/:id/comentarios
    // ─────────────────────────────────────────────────
    router.post("/:id/comentarios", verificarToken, async (req, res) => {
        try {
            const postId = req.params.id;
            const { autor, texto_comentario, parent_id, imagen_url } = req.body;
            if (!texto_comentario?.trim()) return res.status(400).json({ error: "El comentario es obligatorio." });
            if (texto_comentario.length > 20000) return res.status(400).json({ error: "El comentario excede el límite." });

            const emailToSave = req.user.email;

            const result = await db.execute({
                sql: "INSERT INTO comentarios_comunidad (post_id, parent_id, autor, texto_comentario, imagen_url, user_email) VALUES (?, ?, ?, ?, ?, ?)",
                args: [postId, parent_id || null, autor?.trim() || "Anónimo", texto_comentario.trim(), imagen_url || null, emailToSave],
            });

            res.status(201).json({
                id: Number(result.lastInsertRowid), post_id: Number(postId), parent_id: parent_id || null,
                autor: autor?.trim() || "Anónimo", texto_comentario: texto_comentario.trim(),
                imagen_url: imagen_url || null, likes: 0, estado: "visible", es_propio: true,
                user_has_liked: false, fecha_creacion: new Date().toISOString(),
            });

            // 🔔 Notification: comment on post
            const postResult = await db.execute({ sql: "SELECT user_email FROM aportes_comunidad WHERE id = ?", args: [postId] });
            const postUserEmail = postResult.rows[0]?.user_email;
            
            if (postUserEmail && postUserEmail !== emailToSave) {
                db.execute({
                    sql: "INSERT INTO notifications (user_email, tipo, message, related_post_id) VALUES (?, ?, ?, ?)",
                    args: [postUserEmail, "comment", `${autor?.trim() || 'Alguien'} comentó en tu relato 💬`, Number(postId)],
                }).catch(e => console.warn("[Notif]", e.message));
            }
        } catch (err) {
            console.error("[Comunidad] POST comentario error:", err.message);
            res.status(500).json({ error: "Error al crear comentario." });
        }
    });

    // ─────────────────────────────────────────────────
    // PATCH /api/comunidad/comentarios/:id/like (Toggle)
    // ─────────────────────────────────────────────────
    router.patch("/comentarios/:id/like", verificarToken, async (req, res) => {
        try {
            const { id } = req.params;
            const userEmail = req.user.email;
            if (!userEmail) return res.status(400).json({ error: "Se requiere un usuario autenticado." });

            const checkResult = await db.execute({ sql: "SELECT 1 FROM likes_comentarios WHERE comentario_id = ? AND user_email = ?", args: [id, userEmail] });
            const existing = checkResult.rows.length > 0;

            if (existing) {
                await db.execute({ sql: "DELETE FROM likes_comentarios WHERE comentario_id = ? AND user_email = ?", args: [id, userEmail] });
            } else {
                await db.execute({ sql: "INSERT INTO likes_comentarios (comentario_id, user_email) VALUES (?, ?)", args: [id, userEmail] });
            }

            // Sync likes count
            await db.execute({ sql: "UPDATE comentarios_comunidad SET likes = (SELECT COUNT(*) FROM likes_comentarios WHERE comentario_id = ?) WHERE id = ?", args: [id, id] });

            const countResult = await db.execute({ sql: "SELECT COUNT(*) as count FROM likes_comentarios WHERE comentario_id = ?", args: [id] });
            res.json({ likes: countResult.rows[0].count, user_has_liked: !existing });
        } catch (err) {
            console.error("[Comunidad] PATCH comment like error:", err.message);
            res.status(500).json({ error: "Error al procesar like." });
        }
    });

    // ═════════════════════════════════════════════════
    // 🛡️ ENDPOINTS DE MODERACIÓN (Solo admins)
    // ═════════════════════════════════════════════════

    // PATCH /api/comunidad/post/:id/estado
    router.patch("/post/:id/estado", verificarToken, async (req, res) => {
        try {
            const userEmail = req.user.email;
            if (!isAdmin(userEmail)) return res.status(403).json({ error: "No autorizado." });

            const nuevoEstado = req.body.estado === "oculto" ? "oculto" : "visible";
            await db.execute({ sql: "UPDATE aportes_comunidad SET estado = ? WHERE id = ?", args: [nuevoEstado, req.params.id] });
            await logAction(userEmail, "toggle_visibility", "post", Number(req.params.id), nuevoEstado);
            res.json({ id: Number(req.params.id), estado: nuevoEstado });
        } catch (err) {
            console.error("[Comunidad] Moderación post estado error:", err.message);
            res.status(500).json({ error: "Error al cambiar estado." });
        }
    });

    // DELETE /api/comunidad/post/:id
    router.delete("/post/:id", verificarToken, async (req, res) => {
        try {
            const userEmail = req.user.email;
            const postId = req.params.id;

            // Verificar si es admin o si es el autor del post
            if (!isAdmin(userEmail)) {
                const postResult = await db.execute({ sql: "SELECT user_email FROM aportes_comunidad WHERE id = ?", args: [postId] });
                const post = postResult.rows[0];
                if (!post) return res.status(404).json({ error: "Post no encontrado." });
                const storedEmail = (post.user_email || "").toLowerCase();
                if (!userEmail || storedEmail !== userEmail) {
                    return res.status(403).json({ error: "No autorizado. Solo el autor o un administrador puede eliminar este relato." });
                }
            }

            // Manual cascade using db.batch (Turso transaction equivalent)
            const commentsResult = await db.execute({ sql: "SELECT id FROM comentarios_comunidad WHERE post_id = ?", args: [postId] });
            const commentIds = commentsResult.rows.map(r => r.id);

            const batchStatements = [];
            for (const cId of commentIds) {
                batchStatements.push({ sql: "DELETE FROM likes_comentarios WHERE comentario_id = ?", args: [cId] });
            }
            batchStatements.push({ sql: "DELETE FROM comentarios_comunidad WHERE post_id = ?", args: [postId] });
            batchStatements.push({ sql: "DELETE FROM likes_posts WHERE post_id = ?", args: [postId] });
            batchStatements.push({ sql: "DELETE FROM aportes_comunidad WHERE id = ?", args: [postId] });

            await db.batch(batchStatements, "write");

            await logAction(userEmail, "delete", "post", Number(postId), null);
            res.json({ deleted: true, id: Number(postId) });
        } catch (err) {
            console.error("[Comunidad] DELETE post error:", err.message, err.stack);
            res.status(500).json({ error: err.message });
        }
    });

    // PATCH /api/comunidad/post/:id/texto — Editar texto de propio relato
    router.patch("/post/:id/texto", verificarToken, async (req, res) => {
        try {
            const { texto_relato } = req.body;
            const postId = req.params.id;
            if (!texto_relato?.trim()) return res.status(400).json({ error: "El texto es obligatorio." });
            if (texto_relato.length > 55555) return res.status(400).json({ error: "El relato excede el límite." });

            const userEmailClean = req.user.email;
            if (!userEmailClean) return res.status(401).json({ error: "Debes iniciar sesión." });

            // Verificar propiedad
            const postResult = await db.execute({ sql: "SELECT user_email FROM aportes_comunidad WHERE id = ?", args: [postId] });
            const post = postResult.rows[0];
            if (!post) return res.status(404).json({ error: "Relato no encontrado." });
            const storedEmail = (post.user_email || "").toLowerCase();
            if (!isAdmin(userEmailClean) && storedEmail !== userEmailClean) {
                return res.status(403).json({ error: "Solo el autor puede editar este relato." });
            }

            const fechaEditado = new Date().toISOString();
            await db.execute({
                sql: "UPDATE aportes_comunidad SET texto_relato = ?, fecha_editado = ? WHERE id = ?",
                args: [texto_relato.trim(), fechaEditado, postId],
            });

            res.json({ id: Number(postId), texto_relato: texto_relato.trim(), fecha_editado: fechaEditado });
        } catch (err) {
            console.error("[Comunidad] PATCH post texto error:", err.message);
            res.status(500).json({ error: "Error al editar el relato." });
        }
    });



    // PATCH /api/comunidad/comentario/:id/estado
    router.patch("/comentario/:id/estado", verificarToken, async (req, res) => {
        try {
            const userEmail = req.user.email;
            if (!isAdmin(userEmail)) return res.status(403).json({ error: "No autorizado." });

            const nuevoEstado = req.body.estado === "oculto" ? "oculto" : "visible";
            await db.execute({ sql: "UPDATE comentarios_comunidad SET estado = ? WHERE id = ?", args: [nuevoEstado, req.params.id] });
            await logAction(userEmail, "toggle_visibility", "comment", Number(req.params.id), nuevoEstado);
            res.json({ id: Number(req.params.id), estado: nuevoEstado });
        } catch (err) {
            console.error("[Comunidad] Moderación comentario estado error:", err.message);
            res.status(500).json({ error: "Error al cambiar estado." });
        }
    });

    // DELETE /api/comunidad/comentario/:id
    // Permitido: admin OR autor del comentario
    router.delete("/comentario/:id", verificarToken, async (req, res) => {
        try {
            const userEmail = req.user.email;
            if (!userEmail) return res.status(401).json({ error: "Se requiere autenticación." });

            const id = req.params.id;

            // Verificar ownership o admin
            const commentResult = await db.execute({ sql: "SELECT user_email FROM comentarios_comunidad WHERE id = ?", args: [id] });
            if (commentResult.rows.length === 0) return res.status(404).json({ error: "Comentario no encontrado." });
            const commentOwner = commentResult.rows[0].user_email?.toLowerCase();

            if (!isAdmin(userEmail) && commentOwner !== userEmail) {
                return res.status(403).json({ error: "No tienes permiso para eliminar este comentario." });
            }

            // Manual cascade using db.batch
            // 1. Get all child comment IDs
            const childResult = await db.execute({ sql: "SELECT id FROM comentarios_comunidad WHERE parent_id = ?", args: [id] });
            const childIds = childResult.rows.map(r => r.id);

            // 2. Build batch of deletes
            const batchStatements = [];
            for (const childId of childIds) {
                batchStatements.push({ sql: "DELETE FROM likes_comentarios WHERE comentario_id = ?", args: [childId] });
            }
            batchStatements.push({ sql: "DELETE FROM comentarios_comunidad WHERE parent_id = ?", args: [id] });
            batchStatements.push({ sql: "DELETE FROM likes_comentarios WHERE comentario_id = ?", args: [id] });
            batchStatements.push({ sql: "DELETE FROM comentarios_comunidad WHERE id = ?", args: [id] });

            await db.batch(batchStatements, "write");

            if (isAdmin(userEmail)) await logAction(userEmail, "delete", "comment", Number(id), null);
            res.json({ deleted: true, id: Number(id) });
        } catch (err) {
            console.error("[Comunidad] DELETE comentario error:", err.message, err.stack);
            res.status(500).json({ error: err.message });
        }
    });

    // PATCH /api/comunidad/comentario/:id/texto — Editar texto propio
    router.patch("/comentario/:id/texto", verificarToken, async (req, res) => {
        try {
            const userEmail = req.user.email;
            if (!userEmail) return res.status(401).json({ error: "Se requiere autenticación." });

            const id = req.params.id;
            const { texto_comentario } = req.body;
            if (!texto_comentario?.trim()) return res.status(400).json({ error: "El texto no puede estar vacío." });
            if (texto_comentario.length > 20000) return res.status(400).json({ error: "El comentario excede el límite." });

            // Verificar ownership
            const commentResult = await db.execute({ sql: "SELECT user_email FROM comentarios_comunidad WHERE id = ?", args: [id] });
            if (commentResult.rows.length === 0) return res.status(404).json({ error: "Comentario no encontrado." });
            const commentOwner = commentResult.rows[0].user_email?.toLowerCase();

            if (commentOwner !== userEmail && !isAdmin(userEmail)) {
                return res.status(403).json({ error: "No tienes permiso para editar este comentario." });
            }

            const now = new Date().toISOString();
            await db.execute({
                sql: "UPDATE comentarios_comunidad SET texto_comentario = ?, fecha_editado = ? WHERE id = ?",
                args: [texto_comentario.trim(), now, id],
            });

            res.json({ id: Number(id), texto_comentario: texto_comentario.trim(), fecha_editado: now });
        } catch (err) {
            console.error("[Comunidad] PATCH comentario texto error:", err.message);
            res.status(500).json({ error: "Error al editar el comentario." });
        }
    });

    // ═════════════════════════════════════════════════
    // 🚨 ENDPOINTS DE REPORTES
    // ═════════════════════════════════════════════════

    // POST /api/comunidad/reportar — Crear un reporte (máx. 1 por usuario por contenido)
    router.post("/reportar", verificarToken, async (req, res) => {
        try {
            const { tipo, target_id, motivo, detalle } = req.body;

            if (!tipo || !target_id || !motivo) {
                return res.status(400).json({ error: "tipo, target_id y motivo son obligatorios." });
            }
            if (!["post", "comentario"].includes(tipo)) {
                return res.status(400).json({ error: "tipo debe ser 'post' o 'comentario'." });
            }

            const email = req.user.email;

            // Verificar si este usuario ya reportó este contenido
            const existingResult = await db.execute({
                sql: "SELECT 1 FROM reportes_comunidad WHERE tipo = ? AND target_id = ? AND reporter_email = ?",
                args: [tipo, target_id, email],
            });

            if (existingResult.rows.length > 0) {
                return res.status(409).json({ error: "Ya reportaste este contenido anteriormente." });
            }

            await db.execute({
                sql: "INSERT INTO reportes_comunidad (tipo, target_id, motivo, detalle, reporter_email) VALUES (?, ?, ?, ?, ?)",
                args: [tipo, target_id, motivo, detalle || null, email],
            });

            res.status(201).json({ success: true });
        } catch (err) {
            // Handle UNIQUE constraint violation as a fallback
            if (err.message?.includes("UNIQUE constraint")) {
                return res.status(409).json({ error: "Ya reportaste este contenido anteriormente." });
            }
            console.error("[Comunidad] POST reportar error:", err.message);
            res.status(500).json({ error: "Error al registrar reporte." });
        }
    });

    // GET /api/comunidad/moderacion — Dashboard de moderación (admin)
    router.get("/moderacion", verificarToken, async (req, res) => {
        try {
            const userEmail = req.user.email;
            if (!isAdmin(userEmail)) return res.status(403).json({ error: "No autorizado." });

            // Aggregar reportes agrupados por (tipo, target_id)
            const reportesResult = await db.execute(`
                SELECT
                    r.tipo,
                    r.target_id,
                    COUNT(*) as total_reportes,
                    GROUP_CONCAT(r.motivo, '||') as motivos_raw,
                    MIN(r.created_at) as primer_reporte,
                    MAX(r.created_at) as ultimo_reporte
                FROM reportes_comunidad r
                GROUP BY r.tipo, r.target_id
                ORDER BY total_reportes DESC, ultimo_reporte DESC
            `);
            const reportes = reportesResult.rows;

            // Enriquecer con el contenido original
            const resultado = [];
            for (const r of reportes) {
                let contenido = null;
                let autor = null;
                let estado = null;

                if (r.tipo === "post") {
                    const postResult = await db.execute({ sql: "SELECT texto_relato, autor, estado FROM aportes_comunidad WHERE id = ?", args: [r.target_id] });
                    const post = postResult.rows.length > 0 ? postResult.rows[0] : null;
                    if (post) {
                        contenido = post.texto_relato;
                        autor = post.autor;
                        estado = post.estado;
                    }
                } else {
                    const commentResult = await db.execute({ sql: "SELECT texto_comentario, autor, estado FROM comentarios_comunidad WHERE id = ?", args: [r.target_id] });
                    const comment = commentResult.rows.length > 0 ? commentResult.rows[0] : null;
                    if (comment) {
                        contenido = comment.texto_comentario;
                        autor = comment.autor;
                        estado = comment.estado;
                    }
                }

                // Desglose de motivos
                const motivosArr = r.motivos_raw.split("||");
                const motivosDesglose = {};
                motivosArr.forEach(m => {
                    motivosDesglose[m] = (motivosDesglose[m] || 0) + 1;
                });

                resultado.push({
                    tipo: r.tipo,
                    target_id: r.target_id,
                    total_reportes: r.total_reportes,
                    motivos: motivosDesglose,
                    contenido: contenido || "[Contenido eliminado]",
                    autor: autor || "Desconocido",
                    estado,
                    primer_reporte: r.primer_reporte,
                    ultimo_reporte: r.ultimo_reporte,
                });
            }

            res.json(resultado);
        } catch (err) {
            console.error("[Comunidad] GET moderacion error:", err.message);
            res.status(500).json({ error: "Error al obtener datos de moderación." });
        }
    });

    // DELETE /api/comunidad/reportes/:tipo/:targetId — Limpiar reportes (falsa alarma)
    router.delete("/reportes/:tipo/:targetId", verificarToken, async (req, res) => {
        try {
            const userEmail = req.user.email;
            if (!isAdmin(userEmail)) return res.status(403).json({ error: "No autorizado." });

            const { tipo, targetId } = req.params;
            await db.execute({ sql: "DELETE FROM reportes_comunidad WHERE tipo = ? AND target_id = ?", args: [tipo, targetId] });

            res.json({ success: true, cleared: { tipo, target_id: Number(targetId) } });
        } catch (err) {
            console.error("[Comunidad] DELETE reportes error:", err.message);
            res.status(500).json({ error: "Error al limpiar reportes." });
        }
    });

    // ═════════════════════════════════════════════════
    // 📊 ENDPOINT DE MÉTRICAS (Solo admins)
    // ═════════════════════════════════════════════════
    router.get("/admin/metrics", verificarToken, async (req, res) => {
        try {
            const userEmail = req.user.email;
            if (!isAdmin(userEmail)) return res.status(403).json({ error: "No autorizado." });

            const [users, posts, comments, reports, groups] = await Promise.all([
                db.execute("SELECT COUNT(*) as total FROM users"),
                db.execute("SELECT COUNT(*) as total FROM aportes_comunidad"),
                db.execute("SELECT COUNT(*) as total FROM comentarios_comunidad"),
                db.execute("SELECT COUNT(*) as total FROM reportes_comunidad"),
                db.execute("SELECT COUNT(*) as total FROM groups WHERE is_active = 1"),
            ]);

            const postsLast7 = await db.execute(
                "SELECT DATE(fecha_creacion) as dia, COUNT(*) as total FROM aportes_comunidad WHERE fecha_creacion > datetime('now', '-7 days') GROUP BY dia ORDER BY dia DESC"
            );

            res.json({
                totalUsers: Number(users.rows[0]?.total ?? 0),
                totalPosts: Number(posts.rows[0]?.total ?? 0),
                totalComments: Number(comments.rows[0]?.total ?? 0),
                totalReports: Number(reports.rows[0]?.total ?? 0),
                activeGroups: Number(groups.rows[0]?.total ?? 0),
                postsLast7Days: postsLast7.rows.map(r => ({ dia: r.dia, total: Number(r.total) })),
            });
        } catch (err) {
            console.error("[Admin] Metrics error:", err.message);
            res.status(500).json({ error: "Error al obtener métricas." });
        }
    });

    // ═════════════════════════════════════════════════
    // 📜 ENDPOINT DE AUDIT LOG (Solo admins)
    // ═════════════════════════════════════════════════
    router.get("/admin/audit", verificarToken, async (req, res) => {
        try {
            const userEmail = req.user.email;
            if (!isAdmin(userEmail)) return res.status(403).json({ error: "No autorizado." });

            const result = await db.execute(
                "SELECT * FROM audit_log ORDER BY created_at DESC LIMIT 50"
            );

            res.json(result.rows);
        } catch (err) {
            console.error("[Admin] Audit error:", err.message);
            res.status(500).json({ error: "Error al obtener historial." });
        }
    });

    // ═════════════════════════════════════════════════
    // 🔔 ENDPOINTS DE NOTIFICACIONES
    // ═════════════════════════════════════════════════
    router.get("/notifications", verificarToken, async (req, res) => {
        try {
            const email = req.user.email;

            const result = await db.execute({
                sql: "SELECT * FROM notifications WHERE user_email = ? ORDER BY created_at DESC LIMIT 30",
                args: [email],
            });

            const unreadCount = await db.execute({
                sql: "SELECT COUNT(*) as count FROM notifications WHERE user_email = ? AND is_read = 0",
                args: [email],
            });

            res.json({
                notifications: result.rows,
                unreadCount: Number(unreadCount.rows[0]?.count ?? 0),
            });
        } catch (err) {
            console.error("[Notif] GET error:", err.message);
            res.status(500).json({ error: "Error al obtener notificaciones." });
        }
    });

    router.patch("/notifications/read-all", verificarToken, async (req, res) => {
        try {
            const email = req.user.email;

            await db.execute({
                sql: "UPDATE notifications SET is_read = 1 WHERE user_email = ? AND is_read = 0",
                args: [email],
            });

            res.json({ ok: true });
        } catch (err) {
            console.error("[Notif] PATCH read error:", err.message);
            res.status(500).json({ error: "Error al marcar notificaciones." });
        }
    });

    return router;
}
