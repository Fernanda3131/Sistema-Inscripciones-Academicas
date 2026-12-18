
import { useEffect, useState } from "react";
import { BookOpen, Search, Award, UserRound } from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import { obtenerMaterias } from "../../services/materiaService";

function Materias() {
  const [materias, setMaterias] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargarMaterias = async () => {
    try {
      setCargando(true);
      setError("");

      const datos = await obtenerMaterias();
      setMaterias(datos);
    } catch (error) {
      console.error("Error al consultar materias:", error);
      setError("No fue posible cargar las materias.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarMaterias();
  }, []);

  const materiasFiltradas = materias.filter((materia) =>
    materia.nombre.toLowerCase().includes(busqueda.trim().toLowerCase())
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

        {cargando && (
          <p className="dashboard-message">
            Cargando materias...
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

        {!cargando && !error && materiasFiltradas.length === 0 && (
          <div className="dashboard-empty">
            <BookOpen size={35} />
            <h3>
              {materias.length === 0
                ? "No hay materias registradas"
                : "No encontramos materias"}
            </h3>
            <p>
              {materias.length === 0
                ? "Todavía no hay materias disponibles."
                : "Prueba con otro nombre."}
            </p>
          </div>
        )}

        {!cargando && !error && materiasFiltradas.length > 0 && (
          <div className="subjects-grid">
            {materiasFiltradas.map((materia) => (
              <article
                className="subject-card"
                key={materia.materiaId}
              >
                <div className="materia-imagen">
                  <BookOpen size={38} />
                </div>

                <div className="subject-card-top">
                  <span className="status-badge">
                    Disponible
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
              </article>
            ))}
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}

export default Materias;
