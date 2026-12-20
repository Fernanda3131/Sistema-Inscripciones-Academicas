import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  UserRound,
  GraduationCap,
  UsersRound,
  LogOut,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "../styles/sidebar.css";

const menusPorRol = {
  Estudiante: [
    {
      title: "Inicio",
      path: "/estudiante",
      icon: LayoutDashboard,
    },
    {
      title: "Materias",
      path: "/estudiante/materias",
      icon: BookOpen,
    },
    {
      title: "Mis inscripciones",
      path: "/estudiante/inscripciones",
      icon: ClipboardList,
    },
    {
      title: "Directorio de estudiantes",
      path: "/estudiante/directorio",
      icon: UsersRound,
    },
    {
      title: "Mi perfil",
      path: "/estudiante/perfil",
      icon: UserRound,
    },
  ],

  Administrador: [
    {
      title: "Inicio",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
  ],

  Profesor: [
    {
      title: "Mis materias",
      path: "/profesor/materias",
      icon: BookOpen,
    },
    {
      title: "Mi Perfil",
      path: "/profesor/perfil",
      icon: UserRound,
    },
  ],
};

function Sidebar() {
  const navigate = useNavigate();
  const { usuario, cerrarSesion } = useAuth();

  const menuItems = menusPorRol[usuario?.rol] || [];

  const manejarCerrarSesion = () => {
    cerrarSesion();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <GraduationCap size={25} />
        </div>

        <div>
          <h2>EduSystem</h2>
          <span>Portal académico</span>
        </div>
      </div>

      <div className="sidebar-section">
        <span className="sidebar-label">MENÚ PRINCIPAL</span>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                <Icon size={19} />
                <span>{item.title}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-footer">
        <button
          className="logout-button"
          type="button"
          onClick={manejarCerrarSesion}
        >
          <LogOut size={19} />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
