
import api from "./api";

// Consultar el perfil del estudiante autenticado.
export const obtenerMiPerfil = async () => {
  const respuesta = await api.get("/Estudiantes/mi-perfil");

  return respuesta.data;
};

// Actualizar los datos personales y la fotografía.
export const actualizarMiPerfil = async (datos) => {
  const formData = new FormData();

  formData.append("Documento", datos.documento);
  formData.append("Nombres", datos.nombres);
  formData.append("Apellidos", datos.apellidos);

  if (datos.foto instanceof File) {
    formData.append("Foto", datos.foto);
  }

  const respuesta = await api.put(
    "/Estudiantes/mi-perfil",
    formData
  );

  return respuesta.data;
};
