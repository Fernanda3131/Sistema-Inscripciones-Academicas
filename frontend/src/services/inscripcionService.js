import { Await } from "react-router-dom";
import api from "./api";

// Consultar las inscripciones del estudiante autenticado
export const obtenerMisInscripciones = async () => {
    const response = await api.get("/Inscripciones/mis-inscripciones");
    return response.data;
};

// Crear una inscripción
export const crearInscripcion = async (materiaId) => {
    const response = await api.post("/Inscripciones", {
        materiaId: materiaId
    });

    return response.data;
};

export const obtenerCompaneros = async (materiaId) => {
    const response = await api.get(
        `/Inscripciones/${materiaId}/companeros`
    );
    return response.data;
}

// Cancelar una inscripción
export const cancelarInscripcion = async (inscripcionId) => {
    await api.delete(`/Inscripciones/${inscripcionId}`);
};