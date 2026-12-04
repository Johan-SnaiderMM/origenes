// Quién es administrador. Lo usan las rutas de comunidad y de momentos históricos.
// El correo sale del token, y solo se puede iniciar sesión después de verificarlo.

const ADMIN_EMAILS = [
    'admin1@example.com',
    'admin2@example.com',
    'admin3@example.com',
    'admin4@example.com',
    'admin5@example.com',
    'admin6@example.com',
];

export function isAdmin(email) {
    return Boolean(email) && ADMIN_EMAILS.includes(email.toLowerCase().trim());
}

// Va después de verificarToken, que es quien llena req.user.
export function soloAdmin(req, res, next) {
    if (!isAdmin(req.user?.email)) return res.status(403).json({ error: "No autorizado." });
    next();
}
