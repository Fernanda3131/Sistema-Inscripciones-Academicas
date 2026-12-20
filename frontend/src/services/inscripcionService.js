
import api from "./api";

// Consultar las inscripciones del estudiante autenticado.
export const obtenerMisInscripciones = async () => {
  const respuesta = await api.get("/Inscripciones/mis-inscripciones");

  return respuesta.data;
};

// Crear una inscripción.
export const crearInscripcion = async (materiaId) => {
  const respuesta = await api.post("/Inscripciones", {
    materiaId
  });

  return respuesta.data;
};

// Consultar los compañeros inscritos en una materia.
export const obtenerCompaneros = async (materiaId) => {
  const respuesta = await api.get(
    `/Inscripciones/${materiaId}/companeros`
  );

  return respuesta.data;
};

// Cancelar una inscripción.
export const cancelarInscripcion = async (inscripcionId) => {
  const respuesta = await api.delete(
    `/Inscripciones/${inscripcionId}`
  );

  return respuesta.data;
};
