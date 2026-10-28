// ============================================================
// ⚠️ ErrorBoundary — Captura errores de render globales
// Muestra una pantalla elegante en vez de pantalla blanca
// ============================================================
import { Component } from "react";
import "../styles/errorBoundary.css";

export default class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("[ErrorBoundary] 🚨 Error capturado:", error);
        console.error("[ErrorBoundary] Component stack:", errorInfo.componentStack);
    }

    handleReload = () => {
        window.location.href = "/";
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="error-boundary" role="alert">
                    <div className="error-boundary__card">
                        <span className="error-boundary__emoji">⚠️</span>
                        <h1 className="error-boundary__title">Algo salió mal</h1>
                        <p className="error-boundary__message">
                            Ocurrió un error inesperado en la plataforma.
                            No te preocupes, tus datos están seguros.
                        </p>
                        {this.state.error && (
                            <details className="error-boundary__details">
                                <summary>Detalles técnicos</summary>
                                <code>{this.state.error.toString()}</code>
                            </details>
                        )}
                        <button
                            className="error-boundary__btn"
                            onClick={this.handleReload}
                        >
                            🌿 Volver al inicio
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
