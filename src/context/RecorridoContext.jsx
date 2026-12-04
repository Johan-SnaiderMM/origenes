import { createContext, useState, useEffect, useCallback, useRef } from "react";
import { useUI } from "./UIContext";
import { apiFetch } from "../utils/api";
import { generateGroupId } from "../utils/generateGroupId";

export const RecorridoContext = createContext(null);

export function RecorridoProvider({ children }) {
    const { showAlert } = useUI();
    const [modo, setModo] = useState(null); // "solo" | "grupo"
    const [esLider, setEsLider] = useState(false);
    const [groupId, setGroupId] = useState(null);
    const [currentMomentId, _setCurrentMomentId] = useState(null);
    const [currentSceneIndex, _setCurrentSceneIndex] = useState(0);
    const [participantes, setParticipantes] = useState(1);
    const [currentSubtitle, _setSubtitle] = useState("");

    const pollingRef = useRef(null);
    const heartbeatRef = useRef(null);

    // 🔄 Polling: seguidores consultan el estado del grupo cada 2s
    useEffect(() => {
        // Solo los seguidores (no líder) en modo grupo hacen polling
        if (!groupId || esLider || modo !== "grupo") {
            if (pollingRef.current) clearInterval(pollingRef.current);
            return;
        }

        const poll = async () => {
            try {
                const res = await apiFetch(`/api/groups/${groupId}/state`);
                if (!res.ok) return;

                const data = await res.json();

                // Si el grupo fue cerrado por el líder
                if (!data.active) {
                    clearInterval(pollingRef.current);
                    await showAlert("Grupo finalizado", "El líder ha finalizado el recorrido del grupo.");
                    setGroupId(null);
                    setModo(null);
                    return;
                }

                // Actualizar estado local con lo que el líder escribió
                if (data.momentId !== undefined && data.momentId !== null) {
                    _setCurrentMomentId(data.momentId);
                }
                if (data.sceneIndex !== undefined) {
                    _setCurrentSceneIndex(data.sceneIndex);
                }
                if (data.subtitle !== undefined) {
                    _setSubtitle(data.subtitle);
                }
            } catch (err) {
                console.warn("[Polling] Error consultando estado del grupo:", err.message);
            }
        };

        // Poll inmediatamente y luego cada 2 segundos
        poll();
        pollingRef.current = setInterval(poll, 1000);

        return () => {
            if (pollingRef.current) clearInterval(pollingRef.current);
        };
    }, [groupId, esLider, modo]);

    // 💓 Heartbeat: registrar presencia y obtener conteo de participantes
    useEffect(() => {
        if (!groupId || modo !== "grupo") {
            if (heartbeatRef.current) clearInterval(heartbeatRef.current);
            return;
        }

        const userEmail = localStorage.getItem("userEmail");
        if (!userEmail) return;

        const sendHeartbeat = async () => {
            try {
                const res = await apiFetch(`/api/groups/${groupId}/join`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ userEmail }),
                });
                if (res.ok) {
                    const data = await res.json();
                    if (data.participants !== undefined) {
                        setParticipantes(data.participants);
                    }
                }
            } catch (err) {
                console.warn("[Heartbeat] Error:", err.message);
            }
        };

        // Heartbeat inmediato + cada 10 segundos
        sendHeartbeat();
        heartbeatRef.current = setInterval(sendHeartbeat, 10000);

        return () => {
            if (heartbeatRef.current) clearInterval(heartbeatRef.current);
        };
    }, [groupId, modo]);

    // 🏗️ Crear grupo en la BD cuando el líder inicia
    useEffect(() => {
        if (!groupId || !esLider || modo !== "grupo") return;

        apiFetch("/api/groups", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ groupId }),
        })
            .then((res) => {
                // El código ya lo usa otro grupo activo: se intenta con uno nuevo
                if (res.status === 409) setGroupId(generateGroupId());
            })
            .catch((err) => console.error("[Groups] Error creando grupo:", err.message));
    }, [groupId, esLider, modo]);

    // Función para actualizar el momento Y la escena (El líder escribe en la BD)
    const setCurrentMomentId = useCallback((id, sceneIdx) => {
        _setCurrentMomentId(id);
        if (sceneIdx !== undefined) _setCurrentSceneIndex(sceneIdx);

        if (modo === "grupo" && esLider && groupId) {
            const body = { momentId: id };
            if (sceneIdx !== undefined) body.sceneIndex = sceneIdx;

            apiFetch(`/api/groups/${groupId}/state`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            }).catch((err) => console.warn("[Groups] Error actualizando momento:", err.message));
        }
    }, [modo, esLider, groupId]);

    // Función para actualizar SOLO la escena (líder navega dentro del momento)
    const setCurrentSceneIndex = useCallback((idx) => {
        _setCurrentSceneIndex(idx);

        if (modo === "grupo" && esLider && groupId) {
            apiFetch(`/api/groups/${groupId}/state`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ sceneIndex: idx }),
            }).catch((err) => console.warn("[Groups] Error actualizando escena:", err.message));
        }
    }, [modo, esLider, groupId]);

    // Función para actualizar subtítulos (El líder escribe en la BD)
    const setSubtitle = useCallback((text) => {
        _setSubtitle(text);
        if (modo === "grupo" && esLider && groupId) {
            apiFetch(`/api/groups/${groupId}/state`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ subtitle: text }),
            }).catch((err) => console.warn("[Groups] Error actualizando subtítulo:", err.message));
        }
    }, [modo, esLider, groupId]);

    // Función para cerrar el grupo (Solo Líder)
    const cerrarGrupo = useCallback(() => {
        if (modo === "grupo" && esLider && groupId) {
            apiFetch(`/api/groups/${groupId}`, { method: "DELETE" })
                .catch((err) => console.warn("[Groups] Error cerrando grupo:", err.message));
        }
        if (pollingRef.current) clearInterval(pollingRef.current);
        if (heartbeatRef.current) clearInterval(heartbeatRef.current);
        setGroupId(null);
        setEsLider(false);
        setModo(null);
        setParticipantes(1);
    }, [modo, esLider, groupId]);

    return (
        <RecorridoContext.Provider
            value={{
                modo,
                setModo,
                esLider,
                setEsLider,
                groupId,
                setGroupId,
                currentMomentId,
                setCurrentMomentId,
                currentSceneIndex,
                setCurrentSceneIndex,
                participantes,
                currentSubtitle,
                setSubtitle,
                cerrarGrupo
            }}
        >
            {children}
        </RecorridoContext.Provider>
    );
}

