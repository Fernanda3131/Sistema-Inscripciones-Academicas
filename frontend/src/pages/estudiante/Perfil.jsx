
import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  IdCard,
  Camera,
  Save,
  Pencil,
  X,
  CheckCircle,
  LoaderCircle,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";

import {
  obtenerMiPerfil,
  actualizarMiPerfil,
} from "../../services/perfilService";

import api from "../../services/api";

function Perfil() {
  const [perfil, setPerfil] = useState(null);

  const [formulario, setFormulario] = useState({
    documento: "",
    nombres: "",
    apellidos: "",
    foto: null,
  });

  const [vistaPrevia, setVistaPrevia] = useState("");
  const [editando, setEditando] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [intentos, setIntentos] = useState(0);

  const obtenerUrlFoto = (fotoUrl) => {
    if (!fotoUrl) return "";

    if (/^https?:\/\//i.test(fotoUrl)) {
      return fotoUrl;
    }

    const baseURL = api.defaults.baseURL || "";
    const origen = baseURL.replace(/\/api\/?$/, "");

    return `${origen}/${fotoUrl.replace(/^\/+/, "")}`;
  };

  const cargarPerfil = async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta = await obtenerMiPerfil();

      if (respuesta?.exito === false) {
        throw new Error(
          respuesta.mensaje || "No fue posible cargar tu perfil."
        );
      }

      const datos = respuesta?.datos;

      if (!datos || typeof datos !== "object") {
        throw new Error("La respuesta del perfil no es válida.");
      }

      setPerfil(datos);

      setFormulario({
        documento: datos.documento || "",
        nombres: datos.nombres || "",
        apellidos: datos.apellidos || "",
        foto: null,
      });
    } catch (err) {
      console.error("Error al cargar perfil:", err);

      setError(
        err.response?.data?.mensaje ||
          err.message ||
          "No fue posible cargar tu perfil."
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPerfil();
  }, [intentos]);

  useEffect(() => {
    if (!formulario.foto) {
      setVistaPrevia("");
      return;
    }

    const url = URL.createObjectURL(formulario.foto);
    setVistaPrevia(url);

    return () => URL.revokeObjectURL(url);
  }, [formulario.foto]);

  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setFormulario((actual) => ({
      ...actual,
      [name]: value,
    }));
  };

  const manejarFoto = (e) => {
    const archivo = e.target.files?.[0];

    if (!archivo) return;

    const formatosPermitidos = [
      "image/jpeg",
      "image/png",
    ];

    if (!formatosPermitidos.includes(archivo.type)) {
      setError("Selecciona una imagen JPG, JPEG o PNG.");
      e.target.value = "";
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      setError("La fotografía no puede superar los 5 MB.");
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
    setFormulario({
      documento: perfil.documento || "",
      nombres: perfil.nombres || "",
      apellidos: perfil.apellidos || "",
      foto: null,
    });

    setError("");
    setMensaje("");
    setEditando(false);
  };

  const guardarCambios = async (e) => {
    e.preventDefault();

    if (guardando) return;

    if (
      !formulario.documento.trim() ||
      !formulario.nombres.trim() ||
      !formulario.apellidos.trim()
    ) {
      setError("Todos los campos personales son obligatorios.");
      return;
    }

    try {
      setGuardando(true);
      setError("");
      setMensaje("");

      const respuesta = await actualizarMiPerfil({
        documento: formulario.documento.trim(),
        nombres: formulario.nombres.trim(),
        apellidos: formulario.apellidos.trim(),
        foto: formulario.foto,
      });

      if (respuesta?.exito === false) {
        throw new Error(
          respuesta.mensaje || "No fue posible actualizar tu perfil."
        );
      }

      const datosActualizados = respuesta?.datos;

      if (!datosActualizados || typeof datosActualizados !== "object") {
        throw new Error(
          "El servidor no devolvió los datos actualizados del perfil."
        );
      }

      setPerfil(datosActualizados);

      setFormulario({
        documento: datosActualizados.documento || "",
        nombres: datosActualizados.nombres || "",
        apellidos: datosActualizados.apellidos || "",
        foto: null,
      });

      setEditando(false);

      setMensaje(
        respuesta.mensaje || "Perfil actualizado correctamente."
      );
    } catch (err) {
      console.error("Error al actualizar perfil:", err);

      setError(
        err.response?.data?.mensaje ||
          err.message ||
          "No fue posible actualizar tu perfil."
      );
    } finally {
      setGuardando(false);
    }
  };

  const fotoActual = vistaPrevia || obtenerUrlFoto(perfil?.fotoUrl);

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
          <button
            type="button"
            onClick={() => setIntentos((actuales) => actuales + 1)}
          >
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
              Consulta y administra tu información personal.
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
              <p>Datos de tu cuenta de estudiante</p>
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
                {fotoActual ? (
                  <img src={fotoActual} alt="Fotografía de perfil" />
                ) : (
                  <UserRound size={48} />
                )}
              </div>

              <div className="perfil-foto-info">
                <h4>Fotografía de perfil</h4>
                <p>Formatos JPG, JPEG o PNG. Máximo 5 MB.</p>

                {editando && (
                  <label className="perfil-btn-foto">
                    <Camera size={16} />
                    Cambiar fotografía

                    <input
                      type="file"
                      accept="image/jpeg,image/png"
                      onChange={manejarFoto}
                    />
                  </label>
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

                <div className="perfil-input-contenedor perfil-input-bloqueado">
                  <Mail size={18} />

                  <input
                    id="correo"
                    type="email"
                    value={perfil?.correo || ""}
                    disabled
                  />
                </div>

                <small>El correo no se puede modificar aquí.</small>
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
                      <LoaderCircle size={17} className="perfil-spinner" />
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

export default Perfil;
