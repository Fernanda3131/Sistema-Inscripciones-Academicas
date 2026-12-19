
import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { obtenerDirectorio } from "../../services/directorioServices";
import "../../styles/directorio.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5143/api";
const API_ORIGIN = API_URL.replace(/\/api\/?$/, "");

function obtenerUrlFoto(fotoUrl) {
  if (!fotoUrl) return null;

  if (fotoUrl.startsWith("http")) {
    return fotoUrl;
  }

  return `${API_ORIGIN}${fotoUrl.startsWith("/") ? "" : "/"}${fotoUrl}`;
}

function DirectorioEstudiantes() {
  const [estudiantes, setEstudiantes] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(0);
  const [totalRegistros, setTotalRegistros] = useState(0);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let componenteActivo = true;

    const cargarEstudiantes = async () => {
      try {
        setCargando(true);
        setError("");

        const respuesta = await obtenerDirectorio({
          pagina,
          tamanoPagina: 10,
          busqueda
        });

        if (!componenteActivo) return;

        setEstudiantes(respuesta.estudiantes || []);
        setTotalPaginas(respuesta.totalPaginas || 0);
        setTotalRegistros(respuesta.totalRegistros || 0);
      } catch (error) {
        if (!componenteActivo) return;

        setError(
          error.response?.data?.mensaje ||
          "No fue posible cargar el directorio de estudiantes."
        );
      } finally {
        if (componenteActivo) {
          setCargando(false);
        }
      }
    };

    cargarEstudiantes();

    return () => {
      componenteActivo = false;
    };
  }, [pagina, busqueda]);

  const manejarBusqueda = (event) => {
    setBusqueda(event.target.value);
    setPagina(1);
  };

  return (
    <DashboardLayout>
      <main className="directorio-container">
        <header className="directorio-header">
          <div>
            <h1>Directorio de estudiantes</h1>
            <p>Consulta los perfiles de otros estudiantes registrados.</p>
          </div>
        </header>

        <section className="directorio-toolbar">
          <input
            type="search"
            placeholder="Buscar por nombre o apellido..."
            value={busqueda}
            onChange={manejarBusqueda}
            aria-label="Buscar estudiantes"
          />

          <span>
            {totalRegistros} estudiantes encontrados
          </span>
        </section>

        {cargando && (
          <p className="directorio-mensaje">
            Cargando estudiantes...
          </p>
        )}

        {!cargando && error && (
          <div className="directorio-error">
            {error}
            <button onClick={() => setPagina((actual) => actual)}>
              Reintentar
            </button>
          </div>
        )}

        {!cargando && !error && estudiantes.length === 0 && (
          <div className="directorio-vacio">
            No se encontraron estudiantes.
          </div>
        )}

        {!cargando && !error && estudiantes.length > 0 && (
          <>
            <section className="directorio-grid">
              {estudiantes.map((estudiante) => (
                <article
                  className="directorio-card"
                  key={estudiante.estudianteId}
                >
                  {estudiante.fotoUrl ? (
                    <img
                      className="directorio-foto"
                      src={obtenerUrlFoto(estudiante.fotoUrl)}
                      alt={`Fotografía de ${estudiante.nombres}`}
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="directorio-avatar">
                      {estudiante.nombres?.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="directorio-datos">
                    <h3>
                      {estudiante.nombres} {estudiante.apellidos}
                    </h3>
                    <span>Estudiante</span>
                  </div>
                </article>
              ))}
            </section>

            <nav className="directorio-paginacion">
              <button
                disabled={pagina <= 1}
                onClick={() => setPagina((actual) => actual - 1)}
              >
                Anterior
              </button>

              <span>
                Página {pagina} de {totalPaginas}
              </span>

              <button
                disabled={pagina >= totalPaginas}
                onClick={() => setPagina((actual) => actual + 1)}
              >
                Siguiente
              </button>
            </nav>
          </>
        )}
      </main>
    </DashboardLayout>
  );
}

export default DirectorioEstudiantes;
