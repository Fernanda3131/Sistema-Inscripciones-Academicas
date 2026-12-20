import { Routes, Route, Navigate } from "react-router-dom";

// Páginas de autenticación
import Login from "../pages/autenticacion/Login";
import Registro from "../pages/autenticacion/Registro";

// Páginas del estudiante
import Dashboard from "../pages/estudiante/Dashboard";
import Perfil from "../pages/estudiante/Perfil";
import Materias from "../pages/estudiante/Materias";
import MisInscripciones from "../pages/estudiante/MisInscripciones";
import DirectorioEstudiantes from "../pages/estudiante/DirectorioEstudiantes";

// Páginas del administrador
import DashboardAdmin from "../pages/administrador/DashboardAdmin";
import EstudiantesAdmin from "../pages/administrador/EstudiantesAdmin";
import ProfesoresAdmin from "../pages/administrador/ProfesoresAdmin";
import MateriasAdmin from "../pages/administrador/MateriasAdmin";

// Páginas de Profesor
import MateriasProfesor from "../pages/profesor/MateriasProfesor";
import PerfilProfesor from "../pages/profesor/PerfilProfesor";

// Protección de rutas
import ProtectedRoute from "./ProtectedRoute";

function AppRoutes() {
  return (
    <Routes>
      {/* Ruta inicial */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Autenticación */}
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />

      {/* Rutas protegidas del estudiante */}
      <Route element={<ProtectedRoute rolesPermitidos={["Estudiante"]} />}>
        <Route path="/estudiante" element={<Dashboard />} />
        <Route path="/estudiante/materias" element={<Materias />} />
        <Route
          path="/estudiante/inscripciones"
          element={<MisInscripciones />}
        />
        <Route path="/estudiante/perfil" element={<Perfil />} />
        <Route
          path="/estudiante/directorio"
          element={<DirectorioEstudiantes />}
        />
      </Route>

      {/* Rutas protegidas del administrador */}
      <Route element={<ProtectedRoute rolesPermitidos={["Administrador"]} />}>
        <Route path="/admin/dashboard" element={<DashboardAdmin />} />
        <Route path="/admin/estudiantes" element={<EstudiantesAdmin />} />
        <Route path="/admin/profesores" element={<ProfesoresAdmin />} />
        <Route path="/admin/materias" element={<MateriasAdmin />} />
      </Route>
      <Route element={<ProtectedRoute rolesPermitidos={["Profesor"]} />}>
        <Route path="/profesor/materias" element={<MateriasProfesor />} />
        <Route path="/profesor/perfil" element={<PerfilProfesor />} />
      </Route>

      {/* Direcciones desconocidas */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default AppRoutes;
