
import { useEffect, useState } from "react";
import {
  BookOpen,
  Search,
  Award,
  Users,
  Eye,
  X,
  UserRound,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import {
  obtenerMisMaterias,
  obtenerEstudiantesPorMateria,
} from "../../services/profesorService";

// Configuración de imágenes del backend.
const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5143/api";

const API_ORIGIN = API_URL.replace(/\/api\/?$/, "");

const obtenerUrlImagen = (fotoUrl) => {
  if (!fotoUrl || typeof fotoUrl !== "string") {
    return null;
  }

  const ruta = fotoUrl.trim();

  if (!ruta || ruta.toLowerCase() === "string") {
    return null;
  }

  if (/^https?:\/\//i.test(ruta)) {
    return ruta;
  }

  return `${API_ORIGIN}/${ruta.replace(/^\/+/, "")}`;
};

// Extraer y validar listas de las respuestas del backend.
const extraerLista = (respuesta, mensajePredeterminado) => {
  if (
    respuesta === null ||
    respuesta === undefined ||
    typeof respuesta !== "object"
  ) {
    throw new Error(mensajePredeterminado);
  }

  if (Array.isArray(respuesta)) {
    return respuesta;
  }

  if (respuesta.exito === false) {
    throw new Error(
      respuesta.mensaje || mensajePredeterminado
    );
  }

  if (!Array.isArray(respuesta.datos)) {
    throw new Error(mensajePredeterminado);
  }

  return respuesta.datos;
};

// Obtener el mensaje de error del backend.
const obtenerMensajeError = (error, mensajePredeterminado) => {
  return (
    error.response?.data?.mensaje ||
    error.response?.data?.message ||
    error.response?.data?.detail ||
    error.message ||
    mensajePredeterminado
  );
};

function MateriasProfesor() {
  const [materias, setMaterias] = useState([]);
  const [busqueda, setBusqueda] = useState("");

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [materiaSeleccionada, setMateriaSeleccionada] = useState(null);
  const [estudiantes, setEstudiantes] = useState([]);
  const [cargandoEstudiantes, setCargandoEstudiantes] = useState(false);
  const [errorEstudiantes, setErrorEstudiantes] = useState("");

  // Cargar materias asignadas al profesor.
  const cargarMaterias = async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta = await obtenerMisMaterias();

      const datos = extraerLista(
        respuesta,
        "No fue posible cargar tus materias asignadas."
      );

      setMaterias(datos);
    } catch (err) {
      console.error("Error al consultar las materias:", err);

      setError(
        obtenerMensajeError(
          err,
          "No fue posible cargar tus materias asignadas."
        )
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarMaterias();
  }, []);

  // Consultar estudiantes inscritos en una materia.
  const abrirModalEstudiantes = async (materia) => {
    setMateriaSeleccionada(materia);
    setEstudiantes([]);
    setErrorEstudiantes("");
    setCargandoEstudiantes(true);

    try {
      const respuesta = await obtenerEstudiantesPorMateria(
        materia.materiaId
      );

      const datos = extraerLista(
        respuesta,
        "No fue posible consultar los estudiantes de esta materia."
      );

      setEstudiantes(datos);
    } catch (err) {
      console.error("Error al consultar estudiantes:", err);

      setErrorEstudiantes(
        obtenerMensajeError(
          err,
          "No fue posible consultar los estudiantes de esta materia."
        )
      );
    } finally {
      setCargandoEstudiantes(false);
    }
  };

  // Cerrar el modal de estudiantes.
  const cerrarModal = () => {
    if (cargandoEstudiantes) return;

    setMateriaSeleccionada(null);
    setEstudiantes([]);
    setErrorEstudiantes("");
  };

  // Reintentar la consulta de estudiantes.
  const reintentarConsulta = () => {
    if (materiaSeleccionada) {
      abrirModalEstudiantes(materiaSeleccionada);
    }
  };

  // Filtrar materias por nombre.
  const materiasFiltradas = materias.filter((materia) =>
    materia.nombre
      ?.toLowerCase()
      .includes(busqueda.trim().toLowerCase())
  );

  return (
    <DashboardLayout>
      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Mis materias</h2>
            <p>
              Consulta tus materias asignadas y los estudiantes inscritos.
            </p>
          </div>
        </div>

        <div className="materias-search">
          <Search size={19} />

          <input
            type="search"
            placeholder="Buscar una materia..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        {cargando && (
          <p className="dashboard-message">
            Cargando tus materias...
          </p>
        )}

        {!cargando && error && (
          <div className="dashboard-error">
            <p>{error}</p>

            <button type="button" onClick={cargarMaterias}>
              Reintentar
            </button>
          </div>
        )}

        {!cargando && !error && materias.length === 0 && (
          <div className="dashboard-empty">
            <BookOpen size={35} />
            <h3>No tienes materias asignadas</h3>
            <p>Actualmente no tienes materias asignadas.</p>
          </div>
        )}

        {!cargando &&
          !error &&
          materias.length > 0 &&
          materiasFiltradas.length === 0 && (
            <div className="dashboard-empty">
              <BookOpen size={35} />
              <h3>No encontramos materias</h3>
              <p>Prueba con otro nombre.</p>
            </div>
          )}

        {!cargando && !error && materiasFiltradas.length > 0 && (
          <div className="subjects-grid">
            {materiasFiltradas.map((materia) => {
              const imagenUrl = obtenerUrlImagen(materia.fotoUrl);

              return (
                <article
                  className="subject-card"
                  key={materia.materiaId}
                >
                  <div className="materia-imagen">
                    {imagenUrl && (
                      <img
                        src={imagenUrl}
                        alt={`Imagen de ${materia.nombre}`}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";

                          const placeholder =
                            e.currentTarget.nextElementSibling;

                          if (placeholder) {
                            placeholder.style.display = "flex";
                          }
                        }}
                      />
                    )}

                    <div
                      className="materia-imagen-placeholder"
                      style={{
                        display: imagenUrl ? "none" : "flex",
                      }}
                    >
                      <BookOpen size={38} />
                    </div>
                  </div>

                  <div className="subject-card-top">
                    <span className="status-badge">
                      Materia asignada
                    </span>
                  </div>

                  <h3>{materia.nombre}</h3>

                  <p className="materia-descripcion">
                    {materia.descripcion ||
                      "Sin descripción disponible."}
                  </p>

                  <div className="subject-card-footer">
                    <span>
                      <Award size={16} />
                      {materia.creditos} créditos
                    </span>
                  </div>

                  <div className="materia-accion">
                    <button
                      type="button"
                      className="btn-inscripcion"
                      onClick={() => abrirModalEstudiantes(materia)}
                    >
                      <Eye size={17} />
                      Ver estudiantes
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* MODAL DE ESTUDIANTES */}
      {materiaSeleccionada && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              cerrarModal();
            }
          }}
        >
          <div
            className="modal-contenido"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-estudiantes-titulo"
          >
            <button
              type="button"
              className="modal-cerrar"
              onClick={cerrarModal}
              disabled={cargandoEstudiantes}
              aria-label="Cerrar modal"
            >
              <X size={21} />
            </button>

            <div className="modal-icono">
              <Users size={30} />
            </div>

            <h2 id="modal-estudiantes-titulo">
              Estudiantes inscritos
            </h2>

            <p className="modal-descripcion">
              Materia: <strong>{materiaSeleccionada.nombre}</strong>
            </p>

            <div className="companeros-seccion">
              <h3>
                <Users size={19} />
                Lista de estudiantes
              </h3>

              {cargandoEstudiantes && (
                <p className="modal-descripcion">
                  Cargando estudiantes...
                </p>
              )}

              {!cargandoEstudiantes && errorEstudiantes && (
                <div className="mensaje-error-modal">
                  <p>{errorEstudiantes}</p>

                  <button
                    type="button"
                    onClick={reintentarConsulta}
                  >
                    Reintentar
                  </button>
                </div>
              )}

              {!cargandoEstudiantes &&
                !errorEstudiantes &&
                estudiantes.length === 0 && (
                  <p className="modal-descripcion">
                    Actualmente no hay estudiantes inscritos en esta
                    materia.
                  </p>
                )}

              {!cargandoEstudiantes &&
                !errorEstudiantes &&
                estudiantes.length > 0 && (
                  <>
                    <p className="modal-descripcion">
                      Total de estudiantes: {estudiantes.length}
                    </p>

                    <ul className="lista-companeros">
                      {estudiantes.map((estudiante, index) => (
                        <li
                          key={`${estudiante.nombres}-${estudiante.apellidos}-${index}`}
                        >
                          <UserRound size={17} />

                          <span>
                            {estudiante.nombres}{" "}
                            {estudiante.apellidos}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
            </div>

            <div className="modal-acciones modal-acciones-unicas">
              <button
                type="button"
                className="btn-modal-secundario"
                onClick={cerrarModal}
                disabled={cargandoEstudiantes}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default MateriasProfesor;
