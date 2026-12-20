
import api from "./api";

// Obtener las materias asignadas al profesor autenticado.
export const obtenerMisMaterias = async () => {
  const respuesta = await api.get("/Materias/mis-materias");

  return respuesta.data;
};

// Obtener el detalle de una materia.
export const obtenerMateriaPorId = async (materiaId) => {
  const respuesta = await api.get(`/Materias/${materiaId}`);

  return respuesta.data;
};

// Obtener los estudiantes inscritos en una materia del profesor.
export const obtenerEstudiantesPorMateria = async (materiaId) => {
  const respuesta = await api.get(
    `/Inscripciones/materia/${materiaId}/estudiantes`
  );

  return respuesta.data;
};

// Obtener el perfil del profesor autenticado.
export const obtenerMiPerfil = async () => {
  const respuesta = await api.get("/Profesores/mi-perfil");

  return respuesta.data;
};

// Actualizar los datos personales y la fotografía del profesor.
export const actualizarMiPerfil = async (datos) => {
  const formulario = new FormData();

  formulario.append("Documento", datos.documento);
  formulario.append("Nombres", datos.nombres);
  formulario.append("Apellidos", datos.apellidos);
  formulario.append("Correo", datos.correo);
  formulario.append(
    "DescripcionPerfil",
    datos.descripcionPerfil ?? ""
  );

  if (datos.foto instanceof File) {
    formulario.append("Foto", datos.foto);
  }

  const respuesta = await api.put(
    "/Profesores/mi-perfil",
    formulario
  );

  return respuesta.data;
};
