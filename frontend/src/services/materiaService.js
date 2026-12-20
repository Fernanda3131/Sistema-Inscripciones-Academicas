
import api from "./api";

// Consultar todas las materias.
export const obtenerMaterias = async () => {
  const respuesta = await api.get("/Materias");

  return respuesta.data;
};

// Consultar una materia por su identificador.
export const obtenerMateriaPorId = async (materiaId) => {
  const respuesta = await api.get(`/Materias/${materiaId}`);

  return respuesta.data;
};
