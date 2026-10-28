// ============================================================
// 📧 mailer.js — Transporter de Nodemailer (Gmail SMTP)
// Credenciales: process.env.EMAIL_USER / EMAIL_PASS
// Optimizado para Vercel Serverless (lazy init, sin verify)
// ============================================================
import "dotenv/config";
import nodemailer from "nodemailer";

// ── Validación de variables de entorno ──────────────────────
const EMAIL_USER = process.env.EMAIL_USER?.trim();
const EMAIL_PASS = process.env.EMAIL_PASS?.trim();

if (!EMAIL_USER || !EMAIL_PASS) {
    console.error(
        "❌ Nodemailer: Faltan variables EMAIL_USER y/o EMAIL_PASS en .env.\n" +
        "   El envío de correos de verificación estará DESHABILITADO."
    );
}

// ── Lazy transporter (creado bajo demanda, no al importar) ──
// En serverless, evitamos crear la conexión SMTP al cargar el módulo
// porque consume tiempo de cold-start y puede causar timeouts.
let _transporter = null;

function getTransporter() {
    if (_transporter) return _transporter;

    _transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
            user: EMAIL_USER,
            pass: EMAIL_PASS,
        },
        // Timeouts ajustados para Vercel serverless (max ~10s por función)
        connectionTimeout: 5_000,
        greetingTimeout: 5_000,
        socketTimeout: 8_000,
    });

    return _transporter;
}

/**
 * Envía un correo de verificación con enlace tokenizado.
 * @param {string} to — Correo del destinatario
 * @param {string} nombre — Nombre del usuario
 * @param {string} token — Token UUID de verificación
 */
export async function enviarCorreoVerificacion(to, nombre, token) {
    // Guardia: si no hay credenciales configuradas, lanzar error descriptivo
    if (!EMAIL_USER || !EMAIL_PASS) {
        throw new Error(
            "Credenciales de correo no configuradas (EMAIL_USER / EMAIL_PASS). " +
            "No se puede enviar el correo de verificación."
        );
    }

    const BASE_URL = process.env.FRONTEND_URL || (process.env.VERCEL ? "https://origenes-with-ra.vercel.app" : "http://localhost:5173");
    const link = `${BASE_URL}/verificar?token=${token}`;

    const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; background: linear-gradient(135deg, #f0fdf4, #fefce8); border-radius: 16px; overflow: hidden; border: 1px solid #dcfce7;">
        <div style="background: linear-gradient(135deg, #1b5e20, #2e7d32); padding: 28px 24px; text-align: center;">
            <h1 style="margin: 0; color: white; font-size: 22px; font-weight: 800; letter-spacing: 0.02em;">🌿 Orígenes</h1>
            <p style="margin: 6px 0 0; color: rgba(255,255,255,0.85); font-size: 13px;">Verificación de correo electrónico</p>
        </div>
        <div style="padding: 32px 24px;">
            <p style="margin: 0 0 12px; color: #1a1a1a; font-size: 16px;">Hola <strong>${nombre}</strong>,</p>
            <p style="margin: 0 0 24px; color: #5d4037; font-size: 14px; line-height: 1.6;">
                ¡Bienvenido a la comunidad de Orígenes! Para completar tu registro y activar tu cuenta, haz clic en el siguiente botón:
            </p>
            <div style="text-align: center; margin: 24px 0;">
                <a href="${link}" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #1b5e20, #2e7d32); color: white; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 15px; box-shadow: 0 4px 14px rgba(27,94,32,0.3);">
                    ✅ Verificar mi correo
                </a>
            </div>
            <p style="margin: 24px 0 0; color: #8d6e63; font-size: 12px; line-height: 1.5;">
                Si no creaste esta cuenta, puedes ignorar este correo. El enlace expirará al ser usado.
            </p>
        </div>
        <div style="background: rgba(27,94,32,0.04); padding: 16px 24px; text-align: center; border-top: 1px solid #dcfce7;">
            <p style="margin: 0; color: #a1887f; font-size: 11px;">© ${new Date().getFullYear()} Proyecto Orígenes — Urabá, Colombia</p>
        </div>
    </div>`;

    console.log(`[Mailer] Enviando verificación a ${to} con link: ${link}`);

    return getTransporter().sendMail({
        from: `"Orígenes" <${EMAIL_USER}>`,
        to,
        subject: "🌿 Verifica tu correo — Orígenes",
        html,
    });
}

/**
 * Envía un correo de recuperación de contraseña.
 * @param {string} to — Correo del destinatario
 * @param {string} nombre — Nombre del usuario
 * @param {string} token — Token UUID de reset
 */
export async function enviarCorreoRecuperacion(to, nombre, token) {
    if (!EMAIL_USER || !EMAIL_PASS) {
        throw new Error(
            "Credenciales de correo no configuradas (EMAIL_USER / EMAIL_PASS). " +
            "No se puede enviar el correo de recuperación."
        );
    }

    const BASE_URL = process.env.FRONTEND_URL || (process.env.VERCEL ? "https://origenes-with-ra.vercel.app" : "http://localhost:5173");
    const link = `${BASE_URL}/reset-password?token=${token}`;

    const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; background: linear-gradient(135deg, #fefce8, #fff7ed); border-radius: 16px; overflow: hidden; border: 1px solid #fde68a;">
        <div style="background: linear-gradient(135deg, #92400e, #b45309); padding: 28px 24px; text-align: center;">
            <h1 style="margin: 0; color: white; font-size: 22px; font-weight: 800; letter-spacing: 0.02em;">🌿 Orígenes</h1>
            <p style="margin: 6px 0 0; color: rgba(255,255,255,0.85); font-size: 13px;">Recuperación de contraseña</p>
        </div>
        <div style="padding: 32px 24px;">
            <p style="margin: 0 0 12px; color: #1a1a1a; font-size: 16px;">Hola <strong>${nombre}</strong>,</p>
            <p style="margin: 0 0 24px; color: #5d4037; font-size: 14px; line-height: 1.6;">
                Recibimos una solicitud para restablecer tu contraseña. Haz clic en el siguiente botón para crear una nueva:
            </p>
            <div style="text-align: center; margin: 24px 0;">
                <a href="${link}" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #92400e, #b45309); color: white; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 15px; box-shadow: 0 4px 14px rgba(146,64,14,0.3);">
                    🔑 Restablecer contraseña
                </a>
            </div>
            <p style="margin: 24px 0 8px; color: #8d6e63; font-size: 12px; line-height: 1.5;">
                Este enlace expirará en <strong>1 hora</strong>. Si no solicitaste el cambio, puedes ignorar este correo.
            </p>
            <p style="margin: 0; color: #a1887f; font-size: 11px;">
                Por seguridad, el enlace solo puede ser usado una vez.
            </p>
        </div>
        <div style="background: rgba(146,64,14,0.04); padding: 16px 24px; text-align: center; border-top: 1px solid #fde68a;">
            <p style="margin: 0; color: #a1887f; font-size: 11px;">© ${new Date().getFullYear()} Proyecto Orígenes — Urabá, Colombia</p>
        </div>
    </div>`;

    console.log(`[Mailer] Enviando recuperación a ${to} con link: ${link}`);

    return getTransporter().sendMail({
        from: `"Orígenes" <${EMAIL_USER}>`,
        to,
        subject: "🔑 Recuperación de contraseña — Orígenes",
        html,
    });
}

export default { getTransporter };
