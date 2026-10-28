import { createContext, useState, useContext, useCallback } from "react";
import "../styles/modal.css";

const UIContext = createContext(null);

export function UIProvider({ children }) {
    const [modalConfig, setModalConfig] = useState(null);

    const showAlert = useCallback((title, message) => {
        return new Promise((resolve) => {
            setModalConfig({
                title,
                message,
                type: "alert",
                onConfirm: () => {
                    setModalConfig(null);
                    resolve(true);
                },
            });
        });
    }, []);

    const showConfirm = useCallback((title, message) => {
        return new Promise((resolve) => {
            setModalConfig({
                title,
                message,
                type: "confirm",
                onConfirm: () => {
                    setModalConfig(null);
                    resolve(true);
                },
                onCancel: () => {
                    setModalConfig(null);
                    resolve(false);
                },
            });
        });
    }, []);

    return (
        <UIContext.Provider value={{ showAlert, showConfirm }}>
            {children}
            {modalConfig && (
                <div className="modal-overlay">
                    <div className="modal-container">
                        <header className="modal-header">
                            <span style={{ fontSize: "1.5rem" }}>
                                {modalConfig.type === "alert" ? "📢" : "❓"}
                            </span>
                            <h2 className="modal-title">{modalConfig.title}</h2>
                        </header>
                        <div className="modal-content">
                            <p>{modalConfig.message}</p>
                        </div>
                        <footer className="modal-footer">
                            {modalConfig.type === "confirm" && (
                                <button
                                    className="modal-btn modal-btn--secondary"
                                    onClick={modalConfig.onCancel}
                                >
                                    Cancelar
                                </button>
                            )}
                            <button
                                className="modal-btn modal-btn--primary"
                                onClick={modalConfig.onConfirm}
                            >
                                {modalConfig.type === "confirm" ? "Confirmar" : "Entendido"}
                            </button>
                        </footer>
                    </div>
                </div>
            )}
        </UIContext.Provider>
    );
}

export const useUI = () => {
    const context = useContext(UIContext);
    if (!context) {
        throw new Error("useUI must be used within a UIProvider");
    }
    return context;
};
