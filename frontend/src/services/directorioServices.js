import api from "./api";

export const obtenerDirectorio = async ({
  pagina = 1,
  tamanoPagina = 10,
  busqueda = ""
} = {}) => {
  const response = await api.get("/Estudiantes", {
    params: {
      pagina,
      tamanoPagina,
      busqueda: busqueda.trim() || undefined
    }
  });

  return response.data;
};
