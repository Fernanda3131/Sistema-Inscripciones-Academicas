
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const rutasPorRol = {
  Administrador: "/admin/dashboard",
  Estudiante: "/estudiante",
  Profesor: "/profesor/materias"
};

function ProtectedRoute({ rolesPermitidos }) {
  const { autenticado, usuario } = useAuth();

  if (!autenticado) {
    return <Navigate to="/login" replace />;
  }

  const tienePermiso =
    !rolesPermitidos || rolesPermitidos.includes(usuario.rol);

  if (!tienePermiso) {
    const rutaDestino = rutasPorRol[usuario.rol] || "/login";

    return <Navigate to={rutaDestino} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
