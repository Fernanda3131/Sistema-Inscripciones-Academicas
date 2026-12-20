import DashboardLayout from "../../layouts/DashboardLayout";
import { Link } from "react-router-dom";
import { Users, GraduationCap, BookOpen } from "lucide-react";

import "../../styles/dashboard-admin.css";

function DashboardAdmin() {
  const modulos = [
    {
      titulo: "Estudiantes",
      descripcion: "Consulta y administra los registros de estudiantes.",
      icono: Users,
      ruta: "/admin/estudiantes",
    },
    {
      titulo: "Profesores",
      descripcion: "Gestiona los profesores registrados.",
      icono: GraduationCap,
      ruta: "/admin/profesores",
    },
    {
      titulo: "Materias",
      descripcion: "Administra las materias académicas.",
      icono: BookOpen,
      ruta: "/admin/materias",
    },
  ];

  return (
    <DashboardLayout>
      <section className="admin-dashboard">
        <div className="admin-welcome">
          <span className="admin-eyebrow">PANEL ADMINISTRATIVO</span>

          <h1>Bienvenido al panel de administración</h1>

          <p>
            Desde aquí podrás supervisar y gestionar los módulos principales del
            Sistema de Inscripciones.
          </p>
        </div>

        <div className="admin-section-heading">
          <h2>Módulos del sistema</h2>
          <p>Áreas disponibles para la administración.</p>
        </div>

        <div className="admin-module-grid">
          {modulos.map((modulo) => {
            const Icono = modulo.icono;

            const contenido = (
              <>
                <div className="admin-module-icon">
                  <Icono size={24} />
                </div>

                <h3>{modulo.titulo}</h3>
                <p>{modulo.descripcion}</p>
              </>
            );

            return modulo.ruta ? (
              <Link
                to={modulo.ruta}
                className="admin-module-card"
                key={modulo.titulo}
              >
                {contenido}
              </Link>
            ) : (
              <article className="admin-module-card" key={modulo.titulo}>
                {contenido}
              </article>
            );
          })}
        </div>
      </section>
    </DashboardLayout>
  );
}

export default DashboardAdmin;
