
import { useEffect, useState } from "react";
import {
  BookOpen,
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

import {
  obtenerMisInscripciones,
  obtenerCompaneros,
  cancelarInscripcion,
} from "../../services/inscripcionService";

const extraerDatos = (respuesta, mensajePredeterminado) => {
  if (respuesta?.exito === false) {
    throw new Error(respuesta.mensaje || mensajePredeterminado);
  }

  return respuesta?.datos;
};

function MisInscripciones() {
  const [inscripciones, setInscripciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [modal, setModal] = useState(null);
  const [inscripcionSeleccionada, setInscripcionSeleccionada] =
    useState(null);

  const [companeros, setCompaneros] = useState([]);
  const [cargandoCompaneros, setCargandoCompaneros] = useState(false);
  const [errorCompaneros, setErrorCompaneros] = useState("");

  const [procesando, setProcesando] = useState(false);
  const [resultado, setResultado] = useState(null);

  const cargarInscripciones = async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta = await obtenerMisInscripciones();

      const datos = extraerDatos(
        respuesta,
        "No fue posible cargar tus inscripciones."
      );

      if (!Array.isArray(datos)) {
        throw new Error("La respuesta de inscripciones no es válida.");
      }

      setInscripciones(datos);
    } catch (err) {
      console.error("Error al consultar inscripciones:", err);

      setError(
        err.response?.data?.mensaje ||
          err.message ||
          "No fue posible cargar tus inscripciones."
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarInscripciones();
  }, []);

  const abrirDetalles = async (inscripcion) => {
    setInscripcionSeleccionada(inscripcion);
    setCompaneros([]);
    setErrorCompaneros("");
    setResultado(null);
    setModal("detalles");

    try {
      setCargandoCompaneros(true);

      const respuesta = await obtenerCompaneros(inscripcion.materiaId);

      const datos = extraerDatos(
        respuesta,
        "No fue posible consultar los compañeros de esta materia."
      );

      if (!Array.isArray(datos)) {
        throw new Error("La respuesta de compañeros no es válida.");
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

  const cerrarModal = () => {
    if (procesando) return;

    setModal(null);
    setInscripcionSeleccionada(null);
    setCompaneros([]);
    setErrorCompaneros("");
    setResultado(null);
  };

  const abrirConfirmacionCancelacion = () => {
    setModal("confirmar-cancelacion");
  };

  const confirmarCancelacion = async () => {
    if (!inscripcionSeleccionada || procesando) return;

    const id = inscripcionSeleccionada.inscripcionId;
    const nombreMateria = inscripcionSeleccionada.nombreMateria;

    try {
      setProcesando(true);
      setResultado(null);

      const respuesta = await cancelarInscripcion(id);

      if (respuesta?.exito === false) {
        throw new Error(
          respuesta.mensaje || "No fue posible cancelar la inscripción."
        );
      }

      setInscripciones((actuales) =>
        actuales.filter((item) => item.inscripcionId !== id)
      );

      setResultado({
        tipo: "exito",
        titulo: "Inscripción cancelada",
        mensaje:
          respuesta?.mensaje ||
          `Tu inscripción en ${nombreMateria} fue cancelada correctamente.`,
      });

      setModal("resultado");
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

      setModal("resultado");
    } finally {
      setProcesando(false);
    }
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return "No disponible";

    const fechaConvertida = new Date(fecha);

    if (Number.isNaN(fechaConvertida.getTime())) {
      return "No disponible";
    }

    return fechaConvertida.toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <DashboardLayout>
      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Mis inscripciones</h2>
            <p>
              Consulta tus materias inscritas, conoce a tus compañeros
              y administra tus inscripciones.
            </p>
          </div>
        </div>

        <div className="inscripciones-resumen">
          <div className="inscripciones-resumen-icono">
            <BookOpen size={25} />
          </div>

          <div>
            <span>Total de materias inscritas</span>
            <strong>{inscripciones.length} de 3</strong>
          </div>
        </div>

        {cargando && (
          <p className="dashboard-message">
            Cargando tus inscripciones...
          </p>
        )}

        {!cargando && error && (
          <div className="dashboard-error">
            <p>{error}</p>

            <button type="button" onClick={cargarInscripciones}>
              Reintentar
            </button>
          </div>
        )}

        {!cargando && !error && inscripciones.length === 0 && (
          <div className="dashboard-empty">
            <BookOpen size={38} />

            <h3>Aún no tienes inscripciones</h3>

            <p>
              Cuando te inscribas en una materia, aparecerá aquí
              su información.
            </p>
          </div>
        )}

        {!cargando && !error && inscripciones.length > 0 && (
          <div className="subjects-grid">
            {inscripciones.map((inscripcion) => (
              <article
                className="subject-card"
                key={inscripcion.inscripcionId}
              >
                <div className="materia-imagen">
                  <BookOpen size={38} />
                </div>

                <div className="subject-card-top">
                  <span className="status-badge">
                    Inscrito
                  </span>
                </div>

                <h3>{inscripcion.nombreMateria}</h3>

                <p className="subject-professor">
                  <UserRound size={16} />
                  {inscripcion.nombreProfesor}
                </p>

                <div className="subject-card-footer">
                  <span>
                    <Award size={16} />
                    {inscripcion.creditos} créditos
                  </span>
                </div>

                <div className="inscripcion-fecha">
                  <CalendarDays size={16} />
                  <span>
                    Inscrito el:{" "}
                    {formatearFecha(inscripcion.fechaInscripcion)}
                  </span>
                </div>

                <div className="materia-accion">
                  <button
                    type="button"
                    className="btn-inscripcion btn-detalles"
                    onClick={() => abrirDetalles(inscripcion)}
                  >
                    <Eye size={17} />
                    Ver detalles
                  </button>
                </div>
              </article>
            ))}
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

            {/* DETALLES DE LA INSCRIPCIÓN */}
            {modal === "detalles" && inscripcionSeleccionada && (
              <>
                <div className="modal-icono">
                  <BookOpen size={30} />
                </div>

                <h2 id="modal-titulo">
                  Detalles de la inscripción
                </h2>

                <div className="detalle-materia">
                  <h3>{inscripcionSeleccionada.nombreMateria}</h3>

                  <div className="detalle-dato">
                    <UserRound size={17} />
                    <span>
                      Profesor: {inscripcionSeleccionada.nombreProfesor}
                    </span>
                  </div>

                  <div className="detalle-dato">
                    <Award size={17} />
                    <span>
                      {inscripcionSeleccionada.creditos} créditos
                    </span>
                  </div>

                  <div className="detalle-dato">
                    <CalendarDays size={17} />
                    <span>
                      Inscrito el:{" "}
                      {formatearFecha(
                        inscripcionSeleccionada.fechaInscripcion
                      )}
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
                        Todavía no hay otros estudiantes inscritos
                        en esta materia.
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
                            {companero.nombres} {companero.apellidos}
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
                    disabled={procesando}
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

            {/* CONFIRMACIÓN DE CANCELACIÓN */}
            {modal === "confirmar-cancelacion" &&
              inscripcionSeleccionada && (
                <>
                  <div className="modal-icono modal-icono-error">
                    <Trash2 size={30} />
                  </div>

                  <h2 id="modal-titulo">
                    ¿Cancelar inscripción?
                  </h2>

                  <p className="modal-descripcion">
                    Vas a cancelar tu inscripción en{" "}
                    <strong>
                      {inscripcionSeleccionada.nombreMateria}
                    </strong>.
                  </p>

                  <p className="modal-pregunta">
                    Esta acción eliminará tu inscripción. ¿Deseas continuar?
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
                      {procesando ? "Cancelando..." : "Sí, cancelar"}
                    </button>
                  </div>
                </>
              )}

            {/* RESULTADO DE CANCELACIÓN */}
            {modal === "resultado" && resultado && (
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
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default MisInscripciones;
