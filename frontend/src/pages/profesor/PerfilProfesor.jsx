import { useEffect, useRef, useState } from "react";
import {
  UserRound,
  Mail,
  IdCard,
  Save,
  Pencil,
  X,
  CheckCircle,
  LoaderCircle,
  FileText,
  Camera,
} from "lucide-react";

import "../../styles/perfil-profesor.css";

import DashboardLayout from "../../layouts/DashboardLayout";

import {
  obtenerMiPerfil,
  actualizarMiPerfil,
} from "../../services/profesorService";

import api from "../../services/api";

const TAMANO_MAXIMO_FOTO = 5 * 1024 * 1024;

const EXTENSIONES_PERMITIDAS = [".jpg", ".jpeg", ".png"];

const TIPOS_PERMITIDOS = [
  "image/jpeg",
  "image/png",
];

const FORMULARIO_INICIAL = {
  documento: "",
  nombres: "",
  apellidos: "",
  correo: "",
  descripcionPerfil: "",
  foto: null,
};

function PerfilProfesor() {
  const [perfil, setPerfil] = useState(null);

  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);

  const [editando, setEditando] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const inputFotoRef = useRef(null);

  const [vistaPrevia, setVistaPrevia] = useState("");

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

  useEffect(() => {
    if (!formulario.foto) {
      setVistaPrevia("");
      return;
    }

    const urlTemporal = URL.createObjectURL(formulario.foto);

    setVistaPrevia(urlTemporal);

    return () => {
      URL.revokeObjectURL(urlTemporal);
    };
  }, [formulario.foto]);

  const cargarPerfil = async () => {
    try {
      setCargando(true);
      setError("");

      const datos = await obtenerMiPerfil();

      setPerfil(datos);

      setFormulario({
        documento: datos.documento || "",
        nombres: datos.nombres || "",
        apellidos: datos.apellidos || "",
        correo: datos.correo || "",
        descripcionPerfil: datos.descripcionPerfil || "",
        foto: null,
      });
    } catch (err) {
      console.error("Error al cargar el perfil:", err);

      setError(
        err.response?.data?.mensaje ||
          "No fue posible cargar tu perfil."
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPerfil();
  }, []);

  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setFormulario((actual) => ({
      ...actual,
      [name]: value,
    }));
  };

  const manejarFoto = (e) => {
    const archivo = e.target.files?.[0];

    if (!archivo) {
      return;
    }

    const extension = archivo.name
      .substring(archivo.name.lastIndexOf("."))
      .toLowerCase();

    if (!EXTENSIONES_PERMITIDAS.includes(extension)) {
      setError("Solo se permiten fotografías JPG, JPEG o PNG.");
      e.target.value = "";
      return;
    }

    if (
      archivo.type &&
      !TIPOS_PERMITIDOS.includes(archivo.type)
    ) {
      setError("El formato de la fotografía no es válido.");
      e.target.value = "";
      return;
    }

    if (archivo.size === 0 || archivo.size > TAMANO_MAXIMO_FOTO) {
      setError("La fotografía debe tener un tamaño máximo de 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setMensaje("");

    setFormulario((actual) => ({
      ...actual,
      foto: archivo,
    }));
  };

  const cancelarEdicion = () => {
    if (!perfil) {
      return;
    }

    setFormulario({
      documento: perfil.documento || "",
      nombres: perfil.nombres || "",
      apellidos: perfil.apellidos || "",
      correo: perfil.correo || "",
      descripcionPerfil: perfil.descripcionPerfil || "",
      foto: null,
    });

    if (inputFotoRef.current) {
      inputFotoRef.current.value = "";
    }

    setError("");
    setMensaje("");
    setEditando(false);
  };

  const guardarCambios = async (e) => {
    e.preventDefault();

    if (guardando) {
      return;
    }

    if (
      !formulario.documento.trim() ||
      !formulario.nombres.trim() ||
      !formulario.apellidos.trim() ||
      !formulario.correo.trim()
    ) {
      setError("Completa todos los campos obligatorios.");
      return;
    }

    try {
      setGuardando(true);
      setError("");
      setMensaje("");

      const datosActualizados = await actualizarMiPerfil({
        documento: formulario.documento.trim(),
        nombres: formulario.nombres.trim(),
        apellidos: formulario.apellidos.trim(),
        correo: formulario.correo.trim(),
        descripcionPerfil:
          formulario.descripcionPerfil.trim() || null,
        foto: formulario.foto,
      });

      setPerfil(datosActualizados);

      setFormulario({
        documento: datosActualizados.documento || "",
        nombres: datosActualizados.nombres || "",
        apellidos: datosActualizados.apellidos || "",
        correo: datosActualizados.correo || "",
        descripcionPerfil:
          datosActualizados.descripcionPerfil || "",
        foto: null,
      });

      if (inputFotoRef.current) {
        inputFotoRef.current.value = "";
      }

      setEditando(false);
      setMensaje("Perfil actualizado correctamente.");
    } catch (err) {
      console.error("Error al actualizar el perfil:", err);

      setError(
        err.response?.data?.mensaje ||
          "No fue posible actualizar tu perfil."
      );
    } finally {
      setGuardando(false);
    }
  };

  const fotoActual = obtenerUrlFoto(perfil?.fotoUrl);
  const fotoMostrar = vistaPrevia || fotoActual;

  if (cargando) {
    return (
      <DashboardLayout>
        <div className="perfil-estado">
          <LoaderCircle className="perfil-spinner" size={28} />
          <p>Cargando tu perfil...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error && !perfil) {
    return (
      <DashboardLayout>
        <div className="perfil-error">
          <p>{error}</p>

          <button type="button" onClick={cargarPerfil}>
            Reintentar
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <section className="dashboard-section perfil-section">
        <div className="section-heading">
          <div>
            <h2>Mi perfil</h2>
            <p>
              Consulta y administra tu información personal y profesional.
            </p>
          </div>
        </div>

        {mensaje && (
          <div className="perfil-alerta perfil-alerta-exito">
            <CheckCircle size={19} />
            <span>{mensaje}</span>
          </div>
        )}

        {error && (
          <div className="perfil-alerta perfil-alerta-error">
            <X size={19} />
            <span>{error}</span>
          </div>
        )}

        <div className="perfil-card">
          <div className="perfil-card-header">
            <div>
              <h3>Información personal</h3>
              <p>Datos de tu cuenta de profesor.</p>
            </div>

            {!editando && (
              <button
                type="button"
                className="perfil-btn-editar"
                onClick={() => {
                  setError("");
                  setMensaje("");
                  setEditando(true);
                }}
              >
                <Pencil size={16} />
                Editar perfil
              </button>
            )}
          </div>

          <form onSubmit={guardarCambios}>
            <div className="perfil-fotografia">
              <div className="perfil-avatar">
                {fotoMostrar ? (
                  <img
                    src={fotoMostrar}
                    alt="Fotografía de perfil"
                  />
                ) : (
                  <UserRound size={48} />
                )}
              </div>

              <div className="perfil-foto-info">
                <h4>Fotografía de perfil</h4>

                <p>
                  {vistaPrevia
                    ? "Vista previa de tu nueva fotografía."
                    : fotoActual
                      ? "Esta es tu fotografía actual."
                      : "Todavía no tienes una fotografía de perfil."}
                </p>

                {editando && (
                  <>
                    <input
                      ref={inputFotoRef}
                      id="foto"
                      type="file"
                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                      onChange={manejarFoto}
                      disabled={guardando}
                      hidden
                    />

                    <label
                      htmlFor="foto"
                      className="perfil-btn-foto"
                    >
                      <Camera size={16} />
                      Cambiar fotografía
                    </label>

                    <span className="perfil-foto-ayuda">
                      JPG, JPEG o PNG. Máximo 5 MB.
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="perfil-divider" />

            <div className="perfil-form-grid">
              <div className="perfil-campo">
                <label htmlFor="documento">
                  Número de documento
                </label>

                <div className="perfil-input-contenedor">
                  <IdCard size={18} />

                  <input
                    id="documento"
                    name="documento"
                    type="text"
                    maxLength={30}
                    value={formulario.documento}
                    onChange={manejarCambio}
                    disabled={!editando || guardando}
                    required
                  />
                </div>
              </div>

              <div className="perfil-campo">
                <label htmlFor="correo">
                  Correo electrónico
                </label>

                <div className="perfil-input-contenedor">
                  <Mail size={18} />

                  <input
                    id="correo"
                    name="correo"
                    type="email"
                    maxLength={150}
                    value={formulario.correo}
                    onChange={manejarCambio}
                    disabled={!editando || guardando}
                    required
                  />
                </div>
              </div>

              <div className="perfil-campo">
                <label htmlFor="nombres">Nombres</label>

                <div className="perfil-input-contenedor">
                  <UserRound size={18} />

                  <input
                    id="nombres"
                    name="nombres"
                    type="text"
                    maxLength={100}
                    value={formulario.nombres}
                    onChange={manejarCambio}
                    disabled={!editando || guardando}
                    required
                  />
                </div>
              </div>

              <div className="perfil-campo">
                <label htmlFor="apellidos">Apellidos</label>

                <div className="perfil-input-contenedor">
                  <UserRound size={18} />

                  <input
                    id="apellidos"
                    name="apellidos"
                    type="text"
                    maxLength={100}
                    value={formulario.apellidos}
                    onChange={manejarCambio}
                    disabled={!editando || guardando}
                    required
                  />
                </div>
              </div>

              <div className="perfil-campo perfil-campo-completo">
                <div className="perfil-descripcion-header">
                  <label htmlFor="descripcionPerfil">
                    Descripción profesional
                  </label>

                  <span className="perfil-descripcion-contador">
                    {formulario.descripcionPerfil.length}/1000
                  </span>
                </div>

                <div
                  className={`perfil-input-contenedor perfil-textarea-contenedor ${
                    !editando ? "perfil-textarea-contenedor--readonly" : ""
                  }`}
                >
                  <FileText size={18} className="perfil-textarea-icono" />

                  <textarea
                    id="descripcionPerfil"
                    name="descripcionPerfil"
                    maxLength={1000}
                    rows={4}
                    value={formulario.descripcionPerfil}
                    onChange={manejarCambio}
                    disabled={!editando || guardando}
                    placeholder="Describe tu experiencia, formación académica, áreas de especialización y conocimientos profesionales."
                  />
                </div>

                <p className="perfil-descripcion-ayuda">
                  Comparte información sobre tu trayectoria y experiencia
                  para que los estudiantes conozcan tu perfil profesional.
                </p>
              </div>
            </div>

            {editando && (
              <div className="perfil-acciones">
                <button
                  type="button"
                  className="perfil-btn-cancelar"
                  onClick={cancelarEdicion}
                  disabled={guardando}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="perfil-btn-guardar"
                  disabled={guardando}
                >
                  {guardando ? (
                    <>
                      <LoaderCircle
                        size={17}
                        className="perfil-spinner"
                      />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      Guardar cambios
                    </>
                  )}
                </button>
              </div>
            )}
          </form>
        </div>
      </section>
    </DashboardLayout>
  );
}

export default PerfilProfesor;