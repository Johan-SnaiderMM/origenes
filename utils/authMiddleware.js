// ============================================================
// 🛡️ authMiddleware.js — JWT Verification Middleware
// Dos niveles de protección:
//   verificarToken  → Obligatorio (401/403 si falla)
//   tokenOpcional   → Flexible (permite anónimos, rechaza tokens inválidos)
// ============================================================
import jwt from "jsonwebtoken";

/**
 * Middleware OBLIGATORIO: Requiere un JWT válido.
 * Extrae el token de Authorization: Bearer <token>
 * Coloca los datos decodificados en req.user
 */
export function verificarToken(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({ error: "Acceso denegado. Token no provisto." });
    }

    if (!process.env.JWT_SECRET) {
        console.error("[Auth] JWT_SECRET no configurado en el entorno.");
        return res.status(500).json({ error: "Error de configuración del servidor." });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            const message = err.name === "TokenExpiredError"
                ? "Tu sesión ha expirado. Inicia sesión de nuevo."
                : "Token inválido.";
            return res.status(403).json({ error: message });
        }
        req.user = decoded; // { id, email, name, rol, iat, exp }
        next();
    });
}

/**
 * Middleware OPCIONAL: Si hay token, lo valida y pone req.user.
 * Si no hay token, permite continuar sin req.user (anónimo).
 * Si hay token pero es inválido, devuelve 403.
 */
export function tokenOpcional(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        req.user = null;
        return next();
    }

    if (!process.env.JWT_SECRET) {
        req.user = null;
        return next();
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            // Token presente pero inválido → rechazar
            return res.status(403).json({ error: "Token inválido." });
        }
        req.user = decoded;
        next();
    });
}
