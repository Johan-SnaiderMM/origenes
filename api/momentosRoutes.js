// =====================================================
// 🏛️ momentosRoutes.js — CRUD Momentos Históricos + Escenas
// Factory pattern: recibe instancia `db` de @libsql/client (Turso)
// Regla de negocio: periodo_fin vacío → "Actualidad"
// =====================================================
import { Router } from "express";
import { sinCorreoAdmin } from "../utils/privacidad.js";
import { soloAdmin } from "../utils/admin.js";

export default function momentosRoutes(db, verificarToken) {
    const router = Router();

    // ── 1. GET /api/momentos — Todos los momentos con escenas anidadas ──
    router.get("/", async (req, res) => {
        try {
            const momentosResult = await db.execute(
                "SELECT * FROM momentos_historicos ORDER BY periodo_inicio ASC, created_at ASC"
            );

            const escenasResult = await db.execute(
                "SELECT * FROM escenas_detalles ORDER BY orden ASC"
            );

            const resultado = momentosResult.rows.map(m => ({
                ...sinCorreoAdmin(m),
                escenas: escenasResult.rows.filter(e => e.momento_id === m.id),
            }));

            res.json(resultado);
        } catch (err) {
            console.error("[Momentos] GET / error:", err.message);
            res.status(500).json({ error: "Error al obtener momentos." });
        }
    });

    // ── 2. GET /api/momentos/:id — Un solo momento con sus escenas ──
    router.get("/:id", async (req, res) => {
        try {
            const momentoResult = await db.execute({
                sql: "SELECT * FROM momentos_historicos WHERE id = ?",
                args: [req.params.id],
            });
            const momento = momentoResult.rows.length > 0 ? momentoResult.rows[0] : null;

            if (!momento) return res.status(404).json({ error: "Momento no encontrado." });

            const escenasResult = await db.execute({
                sql: "SELECT * FROM escenas_detalles WHERE momento_id = ? ORDER BY orden ASC",
                args: [momento.id],
            });

            res.json({ ...sinCorreoAdmin(momento), escenas: escenasResult.rows });
        } catch (err) {
            console.error("[Momentos] GET /:id error:", err.message);
            res.status(500).json({ error: "Error al obtener momento." });
        }
    });

    // ── 3. POST /api/momentos — Crear un nuevo momento con escenas ──
    router.post("/", verificarToken, soloAdmin, async (req, res) => {
        const { titulo, admin_email, lat, lng, periodo_inicio, periodo_fin, escenas } = req.body;

        if (!titulo?.trim()) {
            return res.status(400).json({ error: "El título es obligatorio." });
        }

        try {
            // Use db.batch for transactional insert of momento + escenas
            // First, insert the momento to get its ID
            const momentoResult = await db.execute({
                sql: `INSERT INTO momentos_historicos (titulo, admin_email, lat, lng, periodo_inicio, periodo_fin)
                      VALUES (?, ?, ?, ?, ?, ?)`,
                args: [titulo.trim(), admin_email || null, lat || 0, lng || 0, periodo_inicio || "Actualidad", periodo_fin || "Actualidad"],
            });

            const momentoId = Number(momentoResult.lastInsertRowid);

            // Then batch-insert all escenas
            if (escenas && escenas.length > 0) {
                const escenaBatch = escenas.map((esc, idx) => ({
                    sql: `INSERT INTO escenas_detalles (momento_id, nombre_escena, imagen_url, narracion, orden)
                          VALUES (?, ?, ?, ?, ?)`,
                    args: [momentoId, esc.nombre_escena, esc.imagen_url, esc.narracion, esc.orden || idx + 1],
                }));
                await db.batch(escenaBatch, "write");
            }

            res.status(201).json({ success: true, id: momentoId });
        } catch (err) {
            console.error("[Momentos] POST / error:", err.message);
            res.status(500).json({ error: "Error al crear momento." });
        }
    });

    // ── 4. PUT /api/momentos/:id — Actualizar momento y reemplazar escenas ──
    router.put("/:id", verificarToken, soloAdmin, async (req, res) => {
        const { titulo, lat, lng, periodo_inicio, periodo_fin, escenas } = req.body;
        const id = req.params.id;

        try {
            // Build a batch: update momento, delete old escenas, insert new escenas
            const batchStatements = [
                {
                    sql: `UPDATE momentos_historicos
                          SET titulo = ?, lat = ?, lng = ?, periodo_inicio = ?, periodo_fin = ?
                          WHERE id = ?`,
                    args: [titulo, lat, lng, periodo_inicio || "Actualidad", periodo_fin || "Actualidad", id],
                },
                {
                    sql: "DELETE FROM escenas_detalles WHERE momento_id = ?",
                    args: [id],
                },
            ];

            if (escenas && escenas.length > 0) {
                escenas.forEach((esc, idx) => {
                    batchStatements.push({
                        sql: `INSERT INTO escenas_detalles (momento_id, nombre_escena, imagen_url, narracion, orden)
                              VALUES (?, ?, ?, ?, ?)`,
                        args: [id, esc.nombre_escena, esc.imagen_url, esc.narracion, esc.orden || idx + 1],
                    });
                });
            }

            await db.batch(batchStatements, "write");
            res.json({ success: true });
        } catch (err) {
            console.error("[Momentos] PUT /:id error:", err.message);
            res.status(500).json({ error: "Error al actualizar momento." });
        }
    });

    // ── 5. DELETE /api/momentos/:id — Eliminar (escenas por CASCADE) ──
    router.delete("/:id", verificarToken, soloAdmin, async (req, res) => {
        try {
            const result = await db.execute({
                sql: "DELETE FROM momentos_historicos WHERE id = ?",
                args: [req.params.id],
            });

            if (result.rowsAffected === 0) {
                return res.status(404).json({ error: "Momento no encontrado." });
            }

            res.json({ success: true, deleted: Number(req.params.id) });
        } catch (err) {
            console.error("[Momentos] DELETE /:id error:", err.message);
            res.status(500).json({ error: "Error al eliminar momento." });
        }
    });

    return router;
}
