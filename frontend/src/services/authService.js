
import api from "./api";

// Iniciar sesión del usuario.
export const iniciarSesion = async (credenciales) => {
  const response = await api.post(
    "/Autenticacion/login",
    credenciales
  );

  return response.data;
};

// Registrar estudiante.
export const registrarEstudiante = async (datos) => {
  const response = await api.post(
    "/Autenticacion/registro-estudiante",
    datos
  );

  return response.data;
};
