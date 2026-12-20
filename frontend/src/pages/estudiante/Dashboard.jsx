
import { useEffect, useState } from "react";
import {
  BookOpen,
  Award,
  ClipboardCheck,
  ArrowRight,
  Clock
} from "lucide-react";
import { Link } from "react-router-dom";

import DashboardLayout from "../../layouts/DashboardLayout";
import StatCard from "../../components/StatCard";
import { obtenerMisInscripciones } from "../../services/inscripcionService";

function Dashboard() {
  const [inscripciones, setInscripciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intentos, setIntentos] = useState(0);

  useEffect(() => {
    let componenteActivo = true;

    const cargarInscripciones = async () => {
      try {
        setCargando(true);
        setError("");

        const respuesta = await obtenerMisInscripciones();

        if (respuesta?.exito === false) {
          throw new Error(
            respuesta.mensaje ||
              "No fue posible cargar tus inscripciones."
          );
        }

        const datos = respuesta?.datos;

        if (!Array.isArray(datos)) {
          throw new Error(
            "La respuesta del servidor no tiene el formato esperado."
          );
        }

        if (componenteActivo) {
          setInscripciones(datos);
        }
      } catch (err) {
        console.error("Error al cargar inscripciones:", err);

        if (componenteActivo) {
          setError(
            err.response?.data?.mensaje ||
              err.message ||
              "No fue posible cargar tus inscripciones. Intenta nuevamente."
          );
        }
      } finally {
        if (componenteActivo) {
          setCargando(false);
        }
      }
    };

    cargarInscripciones();

    return () => {
      componenteActivo = false;
    };
  }, [intentos]);

  const totalMaterias = inscripciones.length;

  const totalCreditos = inscripciones.reduce(
    (total, materia) => total + (Number(materia.creditos) || 0),
    0
  );

  const cuposDisponibles = Math.max(0, 3 - totalMaterias);

  return (
    <DashboardLayout>
      <section className="welcome-section">
        <div>
          <span className="welcome-tag">PORTAL ACADÉMICO</span>

          <h1>¡Bienvenido a tu espacio académico!</h1>

          <p>
            Consulta tus materias, revisa tus inscripciones
            y mantén el control de tu progreso.
          </p>
        </div>

        <div className="welcome-decoration">
          <BookOpen size={75} strokeWidth={1.2} />
        </div>
      </section>

      <section className="stats-grid">
        <StatCard
          title="Materias inscritas"
          value={cargando ? "..." : `${totalMaterias} / 3`}
          description="Máximo permitido"
          icon={BookOpen}
          color="blue"
        />

        <StatCard
          title="Créditos inscritos"
          value={cargando ? "..." : totalCreditos}
          description="De 9 créditos disponibles"
          icon={Award}
          color="green"
        />

        <StatCard
          title="Cupos disponibles"
          value={cargando ? "..." : cuposDisponibles}
          description="Materias que puedes inscribir"
          icon={ClipboardCheck}
          color="purple"
        />
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Mis materias</h2>
            <p>Resumen de tus materias inscritas</p>
          </div>

          <Link to="/estudiante/inscripciones" className="view-all">
            Ver todas
            <ArrowRight size={17} />
          </Link>
        </div>

        {cargando && (
          <p className="dashboard-message">
            Cargando tus materias...
          </p>
        )}

        {!cargando && error && (
          <div className="dashboard-error">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setIntentos((actuales) => actuales + 1)}
            >
              Reintentar
            </button>
          </div>
        )}

        {!cargando && !error && inscripciones.length === 0 && (
          <div className="dashboard-empty">
            <BookOpen size={35} />
            <h3>Aún no tienes materias inscritas</h3>
            <p>
              Consulta las materias disponibles y realiza tu primera inscripción.
            </p>
            <Link to="/estudiante/materias">
              Explorar materias
            </Link>
          </div>
        )}

        {!cargando && !error && inscripciones.length > 0 && (
          <div className="subjects-grid">
            {inscripciones.map((materia) => (
              <article
                className="subject-card"
                key={materia.inscripcionId}
              >
                <div className="subject-card-top">
                  <div className="subject-icon">
                    <BookOpen size={23} />
                  </div>

                  <span className="status-badge">
                    Inscrita
                  </span>
                </div>

                <h3>{materia.nombreMateria}</h3>

                <p className="subject-professor">
                  {materia.nombreProfesor}
                </p>

                <div className="subject-card-footer">
                  <span>
                    <Award size={16} />
                    {materia.creditos} créditos
                  </span>

                  <span>
                    <Clock size={16} />
                    {materia.fechaInscripcion
                      ? new Date(materia.fechaInscripcion).toLocaleDateString("es-CO")
                      : "Fecha no disponible"}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}

export default Dashboard;
