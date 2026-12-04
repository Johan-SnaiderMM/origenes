// Los correos nunca salen en las respuestas públicas.
// En su lugar se envía `es_propio`, calculado en el servidor a partir del token de quien consulta.

const normalizar = (correo) => (correo || "").trim().toLowerCase();

export function sinCorreo({ user_email, ...fila }, correoDeQuienConsulta) {
    const quien = normalizar(correoDeQuienConsulta);
    return { ...fila, es_propio: quien !== "" && normalizar(user_email) === quien };
}

export function sinCorreoAdmin(momento) {
    const publico = { ...momento };
    delete publico.admin_email;
    return publico;
}
