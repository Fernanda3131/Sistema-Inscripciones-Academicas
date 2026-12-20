
import { useEffect, useState } from "react";
import {
  BookOpen,
  Search,
  Award,
  UserRound,
  CheckCircle,
  Users,
  X,
  CalendarDays,
  Trash2,
  Eye,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import { obtenerMaterias } from "../../services/materiaService";
import {
  obtenerMisInscripciones,
  crearInscripcion,
  obtenerCompaneros,
  cancelarInscripcion,
} from "../../services/inscripcionService";

import "../../styles/modal.css";

// Configuración de imágenes del backend.
const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5143/api";

const API_ORIGIN = API_URL.replace(/\/api\/?$/, "");

// Obtener la URL completa de una imagen.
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

// Extraer los datos de una respuesta estandarizada.
const extraerDatos = (respuesta, mensajePredeterminado) => {
  if (respuesta?.exito === false) {
    throw new Error(
      respuesta.mensaje || mensajePredeterminado
    );
  }

  return respuesta?.datos;
};

function Materias() {
  const [materias, setMaterias] = useState([]);
  const [inscripciones, setInscripciones] = useState([]);
  const [busqueda, setBusqueda] = useState("");

  const [cargando, setCargando] = useState(true);
  const [cargandoInscripciones, setCargandoInscripciones] = useState(true);

  const [error, setError] = useState("");
  const [errorInscripciones, setErrorInscripciones] = useState("");

  const [modal, setModal] = useState(null);
  const [materiaSeleccionada, setMateriaSeleccionada] = useState(null);
  const [inscripcionSeleccionada, setInscripcionSeleccionada] = useState(null);

  const [procesando, setProcesando] = useState(false);
  const [resultado, setResultado] = useState(null);

  const [companeros, setCompaneros] = useState([]);
  const [cargandoCompaneros, setCargandoCompaneros] = useState(false);
  const [errorCompaneros, setErrorCompaneros] = useState("");

  // Cargar materias disponibles.
  const cargarMaterias = async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta = await obtenerMaterias();

      const datos = extraerDatos(
        respuesta,
        "No fue posible cargar las materias."
      );

      if (!Array.isArray(datos)) {
        throw new Error(
          "La respuesta de materias no contiene un arreglo."
        );
      }

      setMaterias(datos);
    } catch (err) {
      console.error("Error al consultar materias:", err);

      setError(
        err.message || "No fue posible cargar las materias."
      );
    } finally {
      setCargando(false);
    }
  };

  // Cargar inscripciones del estudiante.
  const cargarInscripciones = async () => {
    try {
      setCargandoInscripciones(true);
      setErrorInscripciones("");

      const respuesta = await obtenerMisInscripciones();

      const datos = extraerDatos(
        respuesta,
        "No fue posible consultar tus inscripciones."
      );

      if (!Array.isArray(datos)) {
        throw new Error(
          "La respuesta de inscripciones no contiene un arreglo."
        );
      }

      setInscripciones(datos);
    } catch (err) {
      console.error("Error al consultar inscripciones:", err);

      setErrorInscripciones(
        err.message ||
          "No fue posible verificar tus inscripciones. Recarga la página para intentarlo nuevamente."
      );
    } finally {
      setCargandoInscripciones(false);
    }
  };

  useEffect(() => {
    cargarMaterias();
    cargarInscripciones();
  }, []);

  // Buscar la inscripción correspondiente a una materia.
  const obtenerInscripcion = (materiaId) => {
    return inscripciones.find(
      (inscripcion) => inscripcion.materiaId === materiaId
    );
  };

  // Abrir confirmación de inscripción.
  const abrirConfirmacion = (materia) => {
    setMateriaSeleccionada(materia);
    setResultado(null);
    setModal("confirmar-inscripcion");
  };

  // Cerrar y limpiar el modal.
  const cerrarModal = () => {
    if (procesando) return;

    setModal(null);
    setMateriaSeleccionada(null);
    setInscripcionSeleccionada(null);
    setResultado(null);
    setCompaneros([]);
    setErrorCompaneros("");
  };

  // Confirmar inscripción.
  const confirmarInscripcion = async () => {
    if (!materiaSeleccionada || procesando) return;

    try {
      setProcesando(true);

      const respuesta = await crearInscripcion(
        materiaSeleccionada.materiaId
      );

      const nuevaInscripcion = extraerDatos(
        respuesta,
        "No fue posible realizar la inscripción."
      );

      if (
        !nuevaInscripcion ||
        typeof nuevaInscripcion !== "object" ||
        Array.isArray(nuevaInscripcion)
      ) {
        throw new Error(
          "El servidor no devolvió los datos de la inscripción."
        );
      }

      setInscripciones((actuales) => [
        ...actuales,
        nuevaInscripcion,
      ]);

      setResultado({
        tipo: "exito",
        titulo: "Inscripción exitosa",
        mensaje:
          respuesta.mensaje ||
          `Te has inscrito correctamente en ${materiaSeleccionada.nombre}.`,
      });

      setModal("resultado-inscripcion");
    } catch (err) {
      console.error("Error al realizar la inscripción:", err);

      setResultado({
        tipo: "error",
        titulo: "No fue posible inscribirte",
        mensaje:
          err.response?.data?.mensaje ||
          err.message ||
          "Ocurrió un error al procesar tu inscripción. Inténtalo nuevamente.",
      });

      setModal("resultado-inscripcion");
    } finally {
      setProcesando(false);
    }
  };

  // Consultar los detalles y compañeros de una materia.
  const abrirDetalles = async (materia, inscripcion) => {
    setMateriaSeleccionada(materia);
    setInscripcionSeleccionada(inscripcion);
    setCompaneros([]);
    setErrorCompaneros("");
    setModal("detalles");

    try {
      setCargandoCompaneros(true);

      const respuesta = await obtenerCompaneros(
        materia.materiaId
      );

      const datos = extraerDatos(
        respuesta,
        "No fue posible consultar los compañeros."
      );

      if (!Array.isArray(datos)) {
        throw new Error(
          "La respuesta de compañeros no contiene un arreglo."
        );
      }

      setCompaneros(datos);
    } catch (err) {
      console.error("Error al consultar compañeros:", err);

      setErrorCompaneros(
        err.response?.data?.mensaje ||
          err.message ||
          "No fue posible consultar los compañeros de esta materia."
      );
    } finally {
      setCargandoCompaneros(false);
    }
  };

  // Abrir confirmación de cancelación.
  const abrirConfirmacionCancelacion = () => {
    setModal("confirmar-cancelacion");
  };

  // Cancelar inscripción.
  const confirmarCancelacion = async () => {
    if (!inscripcionSeleccionada || procesando) return;

    const inscripcionId = inscripcionSeleccionada.inscripcionId;
    const materiaNombre = materiaSeleccionada?.nombre || "la materia";

    try {
      setProcesando(true);
      setResultado(null);

      const respuesta = await cancelarInscripcion(inscripcionId);

      if (respuesta?.exito === false) {
        throw new Error(
          respuesta.mensaje || "No fue posible cancelar la inscripción."
        );
      }

      setInscripciones((actuales) =>
        actuales.filter(
          (item) => item.inscripcionId !== inscripcionId
        )
      );

      setResultado({
        tipo: "exito",
        titulo: "Inscripción cancelada",
        mensaje:
          respuesta.mensaje ||
          `Tu inscripción en ${materiaNombre} fue cancelada correctamente.`,
      });

      setModal("resultado-cancelacion");
    } catch (err) {
      console.error("Error al cancelar inscripción:", err);

      setResultado({
        tipo: "error",
        titulo: "No fue posible cancelar",
        mensaje:
          err.response?.data?.mensaje ||
          err.message ||
          "No se pudo cancelar la inscripción. Inténtalo nuevamente.",
      });

      setModal("resultado-cancelacion");
    } finally {
      setProcesando(false);
    }
  };

  // Filtrar materias por nombre.
  const materiasFiltradas = materias.filter((materia) =>
    materia.nombre
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase())
  );

  return (
    <DashboardLayout>
      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Catálogo de materias</h2>
            <p>
              Explora las materias disponibles y conoce a sus profesores.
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

        {errorInscripciones && (
          <div className="dashboard-error">
            <p>{errorInscripciones}</p>

            <button
              type="button"
              onClick={cargarInscripciones}
            >
              Reintentar
            </button>
          </div>
        )}

        {cargando && (
          <p className="dashboard-message">
            Cargando materias...
          </p>
        )}

        {!cargando && error && (
          <div className="dashboard-error">
            <p>{error}</p>

            <button
              type="button"
              onClick={cargarMaterias}
            >
              Reintentar
            </button>
          </div>
        )}

        {!cargando && !error && materias.length === 0 && (
          <div className="dashboard-empty">
            <BookOpen size={35} />
            <h3>No hay materias registradas</h3>
            <p>Todavía no hay materias disponibles.</p>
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

        {!cargando &&
          !error &&
          materiasFiltradas.length > 0 && (
            <div className="subjects-grid">
              {materiasFiltradas.map((materia) => {
                const inscripcion = obtenerInscripcion(
                  materia.materiaId
                );

                const imagenUrl = obtenerUrlImagen(
                  materia.fotoUrl
                );

                return (
                  <article
                    className="subject-card"
                    key={materia.materiaId}
                  >
                    <div className="materia-imagen">
                      {imagenUrl ? (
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
                      ) : null}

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
                        {inscripcion ? "Inscrito" : "Disponible"}
                      </span>
                    </div>

                    <h3>{materia.nombre}</h3>

                    <p className="materia-descripcion">
                      {materia.descripcion}
                    </p>

                    <p className="subject-professor">
                      <UserRound size={16} />
                      {materia.nombreProfesor}{" "}
                      {materia.apellidosProfesor}
                    </p>

                    <div className="subject-card-footer">
                      <span>
                        <Award size={16} />
                        {materia.creditos} créditos
                      </span>
                    </div>

                    <div className="materia-accion">
                      {inscripcion ? (
                        <button
                          type="button"
                          className="btn-inscripcion btn-detalles"
                          onClick={() =>
                            abrirDetalles(materia, inscripcion)
                          }
                        >
                          <Eye size={17} />
                          Ver detalles
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn-inscripcion"
                          disabled={
                            cargandoInscripciones ||
                            Boolean(errorInscripciones) ||
                            procesando
                          }
                          onClick={() => abrirConfirmacion(materia)}
                        >
                          Inscribirme
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
      </section>

      {/* MODALES */}
      {modal && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) cerrarModal();
          }}
        >
          <div
            className="modal-contenido"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-titulo"
          >
            <button
              type="button"
              className="modal-cerrar"
              onClick={cerrarModal}
              disabled={procesando}
              aria-label="Cerrar"
            >
              <X size={21} />
            </button>

            {/* CONFIRMAR INSCRIPCIÓN */}
            {modal === "confirmar-inscripcion" &&
              materiaSeleccionada && (
                <>
                  <div className="modal-icono">
                    <BookOpen size={30} />
                  </div>

                  <h2 id="modal-titulo">
                    ¿Confirmas tu inscripción?
                  </h2>

                  <p className="modal-descripcion">
                    Estás a punto de inscribirte en esta materia:
                  </p>

                  <div className="modal-materia-info">
                    <h3>{materiaSeleccionada.nombre}</h3>

                    <p>
                      Profesora: {materiaSeleccionada.nombreProfesor}{" "}
                      {materiaSeleccionada.apellidosProfesor}
                    </p>

                    <p>
                      {materiaSeleccionada.creditos} créditos
                    </p>
                  </div>

                  <p className="modal-pregunta">
                    ¿Estás segura de que deseas continuar?
                  </p>

                  <div className="modal-acciones">
                    <button
                      type="button"
                      className="btn-modal-secundario"
                      onClick={cerrarModal}
                      disabled={procesando}
                    >
                      No, volver
                    </button>

                    <button
                      type="button"
                      className="btn-modal-principal"
                      onClick={confirmarInscripcion}
                      disabled={procesando}
                    >
                      {procesando
                        ? "Inscribiendo..."
                        : "Sí, inscribirme"}
                    </button>
                  </div>
                </>
              )}

            {/* RESULTADO DE INSCRIPCIÓN O CANCELACIÓN */}
            {(modal === "resultado-inscripcion" ||
              modal === "resultado-cancelacion") &&
              resultado && (
                <>
                  <div
                    className={`modal-icono ${
                      resultado.tipo === "exito"
                        ? "modal-icono-exito"
                        : "modal-icono-error"
                    }`}
                  >
                    {resultado.tipo === "exito" ? (
                      <CheckCircle size={32} />
                    ) : (
                      <X size={32} />
                    )}
                  </div>

                  <h2 id="modal-titulo">
                    {resultado.titulo}
                  </h2>

                  <p className="modal-descripcion">
                    {resultado.mensaje}
                  </p>

                  <div className="modal-acciones modal-acciones-unicas">
                    <button
                      type="button"
                      className="btn-modal-principal"
                      onClick={cerrarModal}
                    >
                      Entendido
                    </button>
                  </div>
                </>
              )}

            {/* DETALLES DE MATERIA Y COMPAÑEROS */}
            {modal === "detalles" && materiaSeleccionada && (
              <>
                <div className="modal-icono">
                  <BookOpen size={30} />
                </div>

                <h2 id="modal-titulo">
                  Detalles de la materia
                </h2>

                <div className="detalle-materia">
                  <h3>{materiaSeleccionada.nombre}</h3>

                  <p>{materiaSeleccionada.descripcion}</p>

                  <div className="detalle-dato">
                    <UserRound size={17} />
                    <span>
                      {materiaSeleccionada.nombreProfesor}{" "}
                      {materiaSeleccionada.apellidosProfesor}
                    </span>
                  </div>

                  <div className="detalle-dato">
                    <Award size={17} />
                    <span>
                      {materiaSeleccionada.creditos} créditos
                    </span>
                  </div>

                  <div className="detalle-dato">
                    <CalendarDays size={17} />
                    <span>
                      Inscrito el:{" "}
                      {inscripcionSeleccionada?.fechaInscripcion
                        ? new Date(
                            inscripcionSeleccionada.fechaInscripcion
                          ).toLocaleDateString("es-CO")
                        : "No disponible"}
                    </span>
                  </div>
                </div>

                <div className="companeros-seccion">
                  <h3>
                    <Users size={19} />
                    Mis compañeros
                  </h3>

                  {cargandoCompaneros && (
                    <p className="modal-descripcion">
                      Cargando compañeros...
                    </p>
                  )}

                  {!cargandoCompaneros && errorCompaneros && (
                    <p className="mensaje-error-modal">
                      {errorCompaneros}
                    </p>
                  )}

                  {!cargandoCompaneros &&
                    !errorCompaneros &&
                    companeros.length === 0 && (
                      <p className="modal-descripcion">
                        Todavía no hay otros estudiantes inscritos en
                        esta materia.
                      </p>
                    )}

                  {!cargandoCompaneros &&
                    !errorCompaneros &&
                    companeros.length > 0 && (
                      <ul className="lista-companeros">
                        {companeros.map((companero, index) => (
                          <li
                            key={`${companero.nombres}-${companero.apellidos}-${index}`}
                          >
                            <UserRound size={17} />
                            {companero.nombres}{" "}
                            {companero.apellidos}
                          </li>
                        ))}
                      </ul>
                    )}
                </div>

                <div className="modal-acciones">
                  <button
                    type="button"
                    className="btn-modal-peligro"
                    onClick={abrirConfirmacionCancelacion}
                  >
                    <Trash2 size={16} />
                    Cancelar inscripción
                  </button>

                  <button
                    type="button"
                    className="btn-modal-secundario"
                    onClick={cerrarModal}
                  >
                    Cerrar
                  </button>
                </div>
              </>
            )}

            {/* CONFIRMAR CANCELACIÓN */}
            {modal === "confirmar-cancelacion" &&
              materiaSeleccionada && (
                <>
                  <div className="modal-icono modal-icono-error">
                    <Trash2 size={30} />
                  </div>

                  <h2 id="modal-titulo">
                    ¿Cancelar inscripción?
                  </h2>

                  <p className="modal-descripcion">
                    Vas a cancelar tu inscripción en{" "}
                    <strong>{materiaSeleccionada.nombre}</strong>.
                  </p>

                  <p className="modal-pregunta">
                    Esta acción eliminará tu inscripción. ¿Deseas
                    continuar?
                  </p>

                  <div className="modal-acciones">
                    <button
                      type="button"
                      className="btn-modal-secundario"
                      onClick={() => setModal("detalles")}
                      disabled={procesando}
                    >
                      Volver
                    </button>

                    <button
                      type="button"
                      className="btn-modal-peligro"
                      onClick={confirmarCancelacion}
                      disabled={procesando}
                    >
                      {procesando
                        ? "Cancelando..."
                        : "Sí, cancelar"}
                    </button>
                  </div>
                </>
              )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default Materias;
