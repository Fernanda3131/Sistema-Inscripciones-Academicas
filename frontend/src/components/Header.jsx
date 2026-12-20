
import { useEffect, useState } from "react";
import { UserRound } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "../styles/header.css";

import { obtenerMiPerfil as obtenerPerfilEstudiante } from "../services/perfilService";
import { obtenerMiPerfil as obtenerPerfilProfesor } from "../services/profesorService";

const TITULOS_POR_ROL = {
  Estudiante: {
    titulo: "Panel de estudiante",
    descripcion: "Gestiona tu experiencia académica",
  },
  Profesor: {
    titulo: "Panel de profesor",
    descripcion: "Consulta tus materias y estudiantes",
  },
  Administrador: {
    titulo: "Panel de administración",
    descripcion: "Gestiona el sistema de inscripciones",
  },
};

function Header() {
  const { usuario } = useAuth();

  const [perfil, setPerfil] = useState(null);

  const rol = usuario?.rol;

  const encabezado = TITULOS_POR_ROL[rol] || {
    titulo: "Panel",
    descripcion: "Bienvenido al sistema de inscripciones",
  };

  useEffect(() => {
    let componenteActivo = true;

    const cargarPerfil = async () => {
      try {
        let datos = null;

        if (rol === "Estudiante") {
          datos = await obtenerPerfilEstudiante();
        } else if (rol === "Profesor") {
          datos = await obtenerPerfilProfesor();
        }

        if (componenteActivo) {
          setPerfil(datos?.datos || datos);
        }
      } catch (error) {
        console.error("Error al cargar información del encabezado:", error);

        if (componenteActivo) {
          setPerfil(null);
        }
      }
    };

    setPerfil(null);
    cargarPerfil();

    return () => {
      componenteActivo = false;
    };
  }, [rol, usuario?.usuarioId]);

  const obtenerUrlFoto = (fotoUrl) => {
    if (!fotoUrl || typeof fotoUrl !== "string") {
      return "";
    }

    if (/^https?:\/\//i.test(fotoUrl)) {
      return fotoUrl;
    }

    const baseURL = api.defaults.baseURL || "";
    const origen = baseURL.replace(/\/api\/?$/, "");

    return `${origen}/${fotoUrl.replace(/^\/+/, "")}`;
  };

  const nombreCompleto = perfil
    ? `${perfil.nombres || ""} ${perfil.apellidos || ""}`.trim()
    : "";

  const nombreMostrar =
    nombreCompleto || usuario?.correo || "Usuario";

  const iniciales = nombreCompleto
    ? nombreCompleto
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((nombre) => nombre.charAt(0).toUpperCase())
        .join("")
    : (usuario?.correo?.charAt(0).toUpperCase() || "U");

  const foto = obtenerUrlFoto(perfil?.fotoUrl);

  return (
    <header className="header">
      <div className="header-left">
        <div>
          <h2>{encabezado.titulo}</h2>
          <p>{encabezado.descripcion}</p>
        </div>
      </div>

      <div className="header-right">
        <div className="header-user">
          <div className="user-avatar">
            {foto ? (
              <img
                src={foto}
                alt={`Fotografía de ${nombreMostrar}`}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <span>{iniciales}</span>
            )}
          </div>

          <div className="user-info">
            <strong>{nombreMostrar}</strong>
            <span>{rol || "Usuario"}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
