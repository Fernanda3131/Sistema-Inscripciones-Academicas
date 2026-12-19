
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

      {/* Direcciones desconocidas */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default AppRoutes;
