import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import "./index.css";
import { RecorridoProvider } from "./context/RecorridoContext";
import { UIProvider } from "./context/UIContext";
import { LanguageProvider } from "./context/LanguageContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <LanguageProvider>
      <UIProvider>
        <RecorridoProvider>
          <BrowserRouter>
            <ErrorBoundary>
              <App />
            </ErrorBoundary>
          </BrowserRouter>
        </RecorridoProvider>
      </UIProvider>
    </LanguageProvider>
  </React.StrictMode>
);
