// Sesión del navegador y modo invitado.
// El invitado no tiene token: el servidor lo trata como anónimo y rechaza cualquier acción que requiera cuenta.
// La interfaz además le oculta lo que escribiría datos (publicar, comentar, grupos, sugerencias).

const GUEST_KEY = "modoInvitado";
const AUTH_KEYS = ["authToken", "userEmail", "userName", "userRol", "userId"];

export function clearSession() {
    [...AUTH_KEYS, GUEST_KEY].forEach((key) => localStorage.removeItem(key));
}

export function enterGuestMode() {
    clearSession();
    localStorage.setItem(GUEST_KEY, "1");
}

export function isGuest() {
    return localStorage.getItem(GUEST_KEY) === "1" && !localStorage.getItem("userEmail");
}
