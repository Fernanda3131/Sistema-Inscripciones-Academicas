import { Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "../pages/estudiante/Dashboard";
import Login from "../pages/autenticacion/Login";
import Registro from "../pages/autenticacion/Registro";

import Materias from "../pages/estudiante/Materias";

import ProtectedRoute from "./ProtectedRoute";

function PlaceholderPage({ title }) {
  return (
    <div className="placeholder-page">
      <h2>{title}</h2>
      <p>Esta sección estará disponible en una próxima etapa.</p>
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<Login />} />

      <Route path="/registro" element={<Registro />} />
      <Route path="/estudiante/materias" element={<Materias />} />

      {/* Rutas protegidas del estudiante */}
      <Route element={<ProtectedRoute rolesPermitidos={["Estudiante"]} />}>
        <Route path="/estudiante" element={<Dashboard />} />

        <Route
          path="/estudiante/materias"
          element={<PlaceholderPage title="Materias" />}
        />

        <Route
          path="/estudiante/inscripciones"
          element={<PlaceholderPage title="Mis inscripciones" />}
        />

        <Route
          path="/estudiante/perfil"
          element={<PlaceholderPage title="Mi perfil" />}
        />
      </Route>

      {/* Ruta para direcciones desconocidas */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default AppRoutes;
