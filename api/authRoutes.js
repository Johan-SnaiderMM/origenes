// ============================================================
// 🔑 authRoutes.js — Registro con verificación de correo
// Factory pattern: recibe instancia `db` de @libsql/client (Turso)
// ============================================================
import { Router } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { enviarCorreoVerificacion } from "../utils/mailer.js";
import { isAdmin } from "../utils/admin.js";

export default function authRoutes(db, verificarToken) {
    const router = Router();

    // GET /api/auth/yo — qué puede hacer la cuenta que consulta
    router.get("/yo", verificarToken, (req, res) => {
        res.set("Cache-Control", "no-store");
        res.json({ es_admin: isAdmin(req.user.email) });
    });

    // ─────────────────────────────────────────────────
    // POST /api/auth/register
    // Body: { name, email, password, rol?, municipio?, institucion? }
    // Patrón: Insert → sendMail → éxito | Rollback si correo falla
    // ─────────────────────────────────────────────────
    router.post("/register", async (req, res) => {
        let insertedUserId = null;

        try {
            const { name, email, password, rol, municipio, institucion } = req.body;

            if (!name?.trim() || !email?.trim() || !password) {
                return res.status(400).json({ error: "Nombre, correo y contraseña son obligatorios." });
            }

            // Check if exists
            const existingResult = await db.execute({
                sql: "SELECT * FROM users WHERE email = ?",
                args: [email.toLowerCase().trim()],
            });
            if (existingResult.rows.length > 0) {
                return res.status(400).json({ error: "El correo ya está registrado." });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Generate verification token
            const token = crypto.randomUUID();

            // 1. Insert user in DB
            const result = await db.execute({
                sql: `INSERT INTO users (name, email, password, rol, municipio, institucion, correo_verificado, token_verificacion)
                      VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
                args: [name.trim(), email.toLowerCase().trim(), hashedPassword, rol || null, municipio || null, institucion || null, token],
            });
            insertedUserId = Number(result.lastInsertRowid);

            // 2. Send verification email (BLOCKING — rollback if fails)
            await enviarCorreoVerificacion(email.trim(), name.trim(), token);
            console.log(`[Auth] ✉️ Correo de verificación enviado a: ${email}`);

            // 3. Success — user inserted AND email sent
            res.status(201).json({
                id: insertedUserId,
                name: name.trim(),
                email: email.toLowerCase().trim(),
                rol: rol || null,
                correo_verificado: false,
                message: "Registro exitoso. Revisa tu correo para verificar tu cuenta.",
            });
        } catch (err) {
            console.error("🚨 Error crítico en registro:", err.message);

            // ROLLBACK: delete ghost user if it was inserted but email failed
            if (insertedUserId) {
                try {
                    await db.execute({ sql: "DELETE FROM users WHERE id = ?", args: [insertedUserId] });
                    console.log(`[Auth] 🔄 Rollback: usuario ${insertedUserId} eliminado de la BD.`);
                } catch (rollbackErr) {
                    console.error("[Auth] ❌ Error en rollback:", rollbackErr.message);
                }
            }

            if (err.message.includes("UNIQUE constraint")) {
                return res.status(400).json({ error: "El correo ya está registrado." });
            }

            // SMTP / mail error → inform frontend
            res.status(500).json({
                error: "No se pudo enviar el correo de verificación. Intenta registrarte de nuevo.",
                detail: err.message,
            });
        }
    });

    // ─────────────────────────────────────────────────
    // GET /api/auth/verify/:token
    // Verifica el correo del usuario
    // ─────────────────────────────────────────────────
    router.get("/verify/:token", async (req, res) => {
        try {
            const { token } = req.params;
            const result = await db.execute({ sql: "SELECT * FROM users WHERE token_verificacion = ?", args: [token] });
            const user = result.rows.length > 0 ? result.rows[0] : null;

            if (!user) {
                return res.status(400).json({
                    error: "Token inválido o ya utilizado.",
                    verified: false,
                });
            }

            await db.execute({ sql: "UPDATE users SET correo_verificado = 1, token_verificacion = NULL WHERE id = ?", args: [user.id] });

            res.json({
                verified: true,
                message: "¡Correo verificado exitosamente! Ya puedes iniciar sesión.",
                name: user.name,
                email: user.email,
            });
        } catch (err) {
            console.error("[Auth] Verify error:", err.message);
            res.status(500).json({ error: "Error al verificar." });
        }
    });

    // ─────────────────────────────────────────────────
    // POST /api/auth/login
    // Body: { email, password }
    // ─────────────────────────────────────────────────
    router.post("/login", async (req, res) => {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return res.status(400).json({ error: "Correo y contraseña son obligatorios." });
            }

            const result = await db.execute({ sql: "SELECT * FROM users WHERE email = ?", args: [email.toLowerCase().trim()] });
            const user = result.rows.length > 0 ? result.rows[0] : null;

            if (!user) {
                return res.status(400).json({ error: "Usuario no encontrado." });
            }

            const validPassword = await bcrypt.compare(password, user.password);
            if (!validPassword) {
                return res.status(400).json({ error: "Contraseña incorrecta." });
            }

            if (!user.correo_verificado) {
                return res.status(403).json({
                    error: "EMAIL_NOT_VERIFIED",
                    message: "Debes verificar tu correo antes de entrar.",
                    needsVerification: true,
                });
            }

            const token = jwt.sign(
                { id: user.id, email: user.email, name: user.name, rol: user.rol },
                process.env.JWT_SECRET,
                { expiresIn: "7d" }
            );

            res.json({
                token,
                id: user.id,
                name: user.name,
                email: user.email,
                rol: user.rol,
                municipio: user.municipio,
                institucion: user.institucion,
                correo_verificado: !!user.correo_verificado,
            });
        } catch (err) {
            console.error("[Auth] Login error:", err.message);
            res.status(500).json({ error: "Error en el servidor." });
        }
    });

    // ─────────────────────────────────────────────────
    // GET /api/auth/check-verified?email=
    // Utility: check if a user's email is verified
    // ─────────────────────────────────────────────────
    router.get("/check-verified", async (req, res) => {
        try {
            const email = req.query.email?.toLowerCase().trim();
            if (!email) return res.status(400).json({ error: "Email requerido." });

            const result = await db.execute({ sql: "SELECT correo_verificado FROM users WHERE email = ?", args: [email] });
            const row = result.rows.length > 0 ? result.rows[0] : null;

            if (!row) return res.json({ exists: false, verified: false });

            res.json({ exists: true, verified: !!row.correo_verificado });
        } catch (err) {
            console.error("[Auth] Check verified error:", err.message);
            res.status(500).json({ error: "Error en el servidor." });
        }
    });

    // ─────────────────────────────────────────────────
    // POST /api/auth/forgot-password
    // Body: { email }
    // Genera un token de reset y envía el correo
    // ─────────────────────────────────────────────────
    router.post("/forgot-password", async (req, res) => {
        try {
            const { email } = req.body;
            if (!email?.trim()) {
                return res.status(400).json({ error: "El correo es obligatorio." });
            }

            const result = await db.execute({ sql: "SELECT * FROM users WHERE email = ?", args: [email.toLowerCase().trim()] });
            const user = result.rows.length > 0 ? result.rows[0] : null;

            // Siempre responder 200 para no revelar si el email existe
            if (!user) {
                return res.json({
                    message: "Si el correo existe en nuestra base de datos, recibirás un enlace de recuperación.",
                });
            }

            // Generar token y expiración (1 hora)
            const resetToken = crypto.randomUUID();
            const expires = Date.now() + 3600000; // 1 hora en ms

            await db.execute({
                sql: "UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?",
                args: [resetToken, expires, user.id],
            });

            // Enviar correo de recuperación
            const { enviarCorreoRecuperacion } = await import("../utils/mailer.js");
            await enviarCorreoRecuperacion(user.email, user.name, resetToken);

            console.log(`[Auth] 🔑 Correo de recuperación enviado a: ${email}`);

            res.json({
                message: "Si el correo existe en nuestra base de datos, recibirás un enlace de recuperación.",
            });
        } catch (err) {
            console.error("[Auth] Forgot password error:", err.message);
            // No revelar detalles del error al frontend
            res.json({
                message: "Si el correo existe en nuestra base de datos, recibirás un enlace de recuperación.",
            });
        }
    });

    // ─────────────────────────────────────────────────
    // POST /api/auth/reset-password
    // Body: { token, nuevaPassword }
    // Valida token, hashea password, invalida token
    // ─────────────────────────────────────────────────
    router.post("/reset-password", async (req, res) => {
        try {
            const { token, nuevaPassword } = req.body;

            if (!token || !nuevaPassword) {
                return res.status(400).json({ error: "Token y nueva contraseña son obligatorios." });
            }

            if (nuevaPassword.length < 6) {
                return res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres." });
            }

            const result = await db.execute({ sql: "SELECT * FROM users WHERE reset_token = ?", args: [token] });
            const user = result.rows.length > 0 ? result.rows[0] : null;

            if (!user) {
                return res.status(400).json({ error: "El enlace es inválido o ya fue utilizado." });
            }

            if (user.reset_token_expires && Date.now() > user.reset_token_expires) {
                // Limpiar token expirado
                await db.execute({ sql: "UPDATE users SET reset_token = NULL, reset_token_expires = NULL WHERE id = ?", args: [user.id] });
                return res.status(400).json({ error: "El enlace ha expirado. Solicita uno nuevo." });
            }

            // Hash nueva contraseña e invalidar token
            const hashedPassword = await bcrypt.hash(nuevaPassword, 10);

            await db.execute({
                sql: "UPDATE users SET password = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?",
                args: [hashedPassword, user.id],
            });

            console.log(`[Auth] ✅ Contraseña actualizada para: ${user.email}`);

            res.json({ success: true, message: "Contraseña actualizada correctamente." });
        } catch (err) {
            console.error("[Auth] Reset password error:", err.message);
            res.status(500).json({ error: "Error al restablecer la contraseña." });
        }
    });

    return router;
}
