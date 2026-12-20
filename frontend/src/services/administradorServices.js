
import api from "./api";

// Administración de Estudiantes

const obtenerEstudiantes = async (
  pagina = 1,
  tamanoPagina = 10,
  busqueda = "",
) => {
  const respuesta = await api.get("/AdministracionEstudiantes", {
    params: {
      pagina,
      tamanoPagina,
      busqueda: busqueda.trim() || undefined,
    },
  });

  return respuesta.data;
};

const obtenerDetalleEstudiante = async (estudianteId) => {
  const respuesta = await api.get(
    `/AdministracionEstudiantes/${estudianteId}`,
  );

  return respuesta.data;
};

const cambiarEstadoEstudiante = async (estudianteId, activo) => {
  const respuesta = await api.patch(
    `/AdministracionEstudiantes/${estudianteId}/estado`,
    { activo },
  );

  return respuesta.data;
};

const actualizarEstudiante = async (estudianteId, datos) => {
  const respuesta = await api.put(
    `/AdministracionEstudiantes/${estudianteId}`,
    datos,
  );

  return respuesta.data;
};

// Administración de Profesores

const crearProfesor = async (datos) => {
  const respuesta = await api.post("/Profesores", datos);

  return respuesta.data;
};

const obtenerProfesores = async () => {
  const respuesta = await api.get("/Profesores");

  return respuesta.data;
};

const obtenerDetalleProfesor = async (profesorId) => {
  const respuesta = await api.get(`/Profesores/${profesorId}`);

  return respuesta.data;
};

const actualizarProfesor = async (profesorId, datos) => {
  const respuesta = await api.put(`/Profesores/${profesorId}`, datos);

  return respuesta.data;
};

const cambiarEstadoProfesor = async (profesorId, activo) => {
  const respuesta = await api.patch(
    `/Profesores/${profesorId}/estado`,
    { activo },
  );

  return respuesta.data;
};

// Administración de Materias

const obtenerMaterias = async () => {
  const respuesta = await api.get("/Materias");

  return respuesta.data;
};

const obtenerDetalleMateria = async (materiaId) => {
  const respuesta = await api.get(`/Materias/${materiaId}`);

  return respuesta.data;
};

const construirFormularioMateria = (datos) => {
  const formulario = new FormData();

  formulario.append("nombre", datos.nombre);
  formulario.append("descripcion", datos.descripcion);
  formulario.append("profesorId", String(datos.profesorId));

  if (datos.foto instanceof File) {
    formulario.append("foto", datos.foto);
  }

  return formulario;
};

const crearMateria = async (datos) => {
  const formulario = construirFormularioMateria(datos);

  const respuesta = await api.post("/Materias", formulario);

  return respuesta.data;
};

const actualizarMateria = async (materiaId, datos) => {
  const formulario = construirFormularioMateria(datos);

  const respuesta = await api.put(
    `/Materias/${materiaId}`,
    formulario,
  );

  return respuesta.data;
};

const eliminarMateria = async (materiaId) => {
  const respuesta = await api.delete(`/Materias/${materiaId}`);

  return respuesta.data;
};

// Servicio de Administración

const administracionService = {
  obtenerEstudiantes,
  obtenerDetalleEstudiante,
  cambiarEstadoEstudiante,
  actualizarEstudiante,

  crearProfesor,
  obtenerProfesores,
  obtenerDetalleProfesor,
  actualizarProfesor,
  cambiarEstadoProfesor,

  obtenerMaterias,
  obtenerDetalleMateria,
  crearMateria,
  actualizarMateria,
  eliminarMateria,
};

export default administracionService;
