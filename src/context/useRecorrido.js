import { useContext } from "react";
import { RecorridoContext } from "./RecorridoContext";

export function useRecorrido() {
    const context = useContext(RecorridoContext);
    
    if (!context) {
        throw new Error("useRecorrido debe usarse dentro de RecorridoProvider");
    }
    
    return context;
}
