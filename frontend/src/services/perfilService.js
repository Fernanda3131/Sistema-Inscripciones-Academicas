import api from "./api";

// Consultar perfil del estudiante autenticado
export const obtenerMiPerfil = async () => {
  const response = await api.get("/Estudiantes/mi-perfil");
  return response.data;
};

// Actualizar datos personales y fotografía

export const actualizarMiPerfil = async (datos) => {
  const formData = new FormData();

  formData.append("Documento", datos.documento);
  formData.append("Nombres", datos.nombres);
  formData.append("Apellidos", datos.apellidos);

  if (datos.foto instanceof File) {
    formData.append("Foto", datos.foto);
  }

  const response = await api.put(
    "/Estudiantes/mi-perfil",
    formData
  );

  return response.data;
};
