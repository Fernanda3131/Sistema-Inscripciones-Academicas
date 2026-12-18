
import api from "./api";

export const obtenerMaterias = async () => {
  const response = await api.get("/Materias");

  if (!Array.isArray(response.data)) {
    throw new Error("La respuesta de materias no es un arreglo.");
  }

  return response.data;
};

export const obtenerMateriaPorId = async (materiaId) => {
  const response = await api.get(`/Materias/${materiaId}`);
  return response.data;
};
