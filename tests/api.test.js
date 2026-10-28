// ============================================================
// 🧪 Tests Básicos — Endpoints Críticos del Backend
// Ejecutar: npm test (requiere servidor corriendo en localhost:3000)
// ============================================================
import { describe, it, expect } from "vitest";

const API = process.env.TEST_API_URL || "https://origenes-priv.vercel.app";

// ── Helper ──
async function post(path, body = {}) {
    return fetch(`${API}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
}

async function get(path) {
    return fetch(`${API}${path}`);
}

// ═════════════════════════════════════════════════════════════
// 🏥 HEALTH CHECK
// ═════════════════════════════════════════════════════════════
describe("Health Check", () => {
    it("GET /ping → responde ok", async () => {
        const res = await get("/ping");
        expect(res.status).toBe(200);
        const text = await res.text();
        expect(text).toBe("ok");
    });
});

// ═════════════════════════════════════════════════════════════
// 🔑 AUTH
// ═════════════════════════════════════════════════════════════
describe("Auth API", () => {
    it("POST /api/auth/login — rechaza sin credenciales", async () => {
        const res = await post("/api/auth/login", {});
        expect(res.status).toBe(400);
        const data = await res.json();
        expect(data.error).toBeDefined();
    });

    it("POST /api/auth/login — rechaza usuario inexistente", async () => {
        const res = await post("/api/auth/login", {
            email: "noexiste_test_xyz@test.com",
            password: "wrong123",
        });
        expect(res.status).toBe(400);
    });

    it("POST /api/auth/register — rechaza sin campos obligatorios", async () => {
        const res = await post("/api/auth/register", {});
        expect(res.status).toBe(400);
        const data = await res.json();
        expect(data.error).toContain("obligatorio");
    });

    it("GET /api/auth/check-verified — rechaza sin email", async () => {
        const res = await get("/api/auth/check-verified");
        expect(res.status).toBe(400);
    });
});

// ═════════════════════════════════════════════════════════════
// 💬 COMUNIDAD
// ═════════════════════════════════════════════════════════════
describe("Comunidad API", () => {
    it("GET /api/comunidad — devuelve array de posts", async () => {
        const res = await get("/api/comunidad");
        expect(res.status).toBe(200);
        const data = await res.json();
        expect(Array.isArray(data)).toBe(true);
    });

    it("POST /api/comunidad — rechaza sin texto de relato", async () => {
        const res = await post("/api/comunidad", {});
        expect(res.status).toBe(400);
        const data = await res.json();
        expect(data.error).toContain("obligatorio");
    });

    it("POST /api/comunidad — rechaza relato excesivamente largo", async () => {
        const res = await post("/api/comunidad", {
            texto_relato: "x".repeat(60000),
        });
        expect(res.status).toBe(400);
    });

    it("PATCH /api/comunidad/1/like — rechaza sin userEmail", async () => {
        const res = await fetch(`${API}/api/comunidad/1/like`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
        });
        expect(res.status).toBe(400);
    });
});

// ═════════════════════════════════════════════════════════════
// 🌐 GROUPS
// ═════════════════════════════════════════════════════════════
describe("Groups API", () => {
    const testGroupId = `URABA-TEST-${Date.now()}`;

    it("POST /api/groups — crea grupo exitosamente", async () => {
        const res = await post("/api/groups", { groupId: testGroupId });
        expect(res.status).toBe(201);
        const data = await res.json();
        expect(data.groupId).toBe(testGroupId);
        expect(data.active).toBe(true);
    });

    it("GET /api/groups/:id/check-leader — verifica grupo activo", async () => {
        const res = await get(`/api/groups/${testGroupId}/check-leader`);
        expect(res.status).toBe(200);
        const data = await res.json();
        expect(data.active).toBe(true);
    });

    it("GET /api/groups/:id/state — devuelve estado del grupo", async () => {
        const res = await get(`/api/groups/${testGroupId}/state`);
        expect(res.status).toBe(200);
        const data = await res.json();
        expect(data).toHaveProperty("active");
        expect(data).toHaveProperty("sceneIndex");
    });

    it("POST /api/groups/:id/join — registra heartbeat", async () => {
        const res = await post(`/api/groups/${testGroupId}/join`, {
            userEmail: "test-vitest@test.com",
        });
        expect(res.status).toBe(200);
        const data = await res.json();
        expect(data.participants).toBeGreaterThanOrEqual(1);
    });

    it("GET /api/groups/:id/participants — devuelve conteo", async () => {
        const res = await get(`/api/groups/${testGroupId}/participants`);
        expect(res.status).toBe(200);
        const data = await res.json();
        expect(data.participants).toBeGreaterThanOrEqual(0);
    });

    it("DELETE /api/groups/:id — cierra grupo", async () => {
        const res = await fetch(`${API}/api/groups/${testGroupId}`, {
            method: "DELETE",
        });
        expect(res.status).toBe(200);
        const data = await res.json();
        expect(data.ok).toBe(true);
    });
});

// ═════════════════════════════════════════════════════════════
// 🤖 ARUMA
// ═════════════════════════════════════════════════════════════
describe("Aruma API", () => {
    it("POST /api/aruma — rechaza sin pregunta", async () => {
        const res = await post("/api/aruma", {});
        expect(res.status).toBe(400);
        const data = await res.json();
        expect(data.error).toContain("pregunta");
    });

    it("POST /api/tts — rechaza sin texto", async () => {
        const res = await post("/api/tts", {});
        expect(res.status).toBe(400);
        const data = await res.json();
        expect(data.error).toContain("texto");
    });
});

// ═════════════════════════════════════════════════════════════
// 🛡️ MODERACIÓN (acceso denegado sin admin)
// ═════════════════════════════════════════════════════════════
describe("Moderación — Acceso no autorizado", () => {
    it("PATCH /api/comunidad/post/1/estado — rechaza sin admin", async () => {
        const res = await fetch(`${API}/api/comunidad/post/1/estado`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userEmail: "hacker@evil.com", estado: "oculto" }),
        });
        expect(res.status).toBe(403);
    });

    it("GET /api/comunidad/admin/metrics — rechaza sin admin", async () => {
        const res = await get("/api/comunidad/admin/metrics?userEmail=hacker@evil.com");
        expect(res.status).toBe(403);
    });

    it("GET /api/comunidad/admin/audit — rechaza sin admin", async () => {
        const res = await get("/api/comunidad/admin/audit?userEmail=hacker@evil.com");
        expect(res.status).toBe(403);
    });
});
