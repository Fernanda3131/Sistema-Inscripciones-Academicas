
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Mail,
  Lock,
  User,
  IdCard,
  ArrowLeft
} from "lucide-react";

import { registrarEstudiante } from "../../services/authService";

function Registro() {
  const navigate = useNavigate();
  const temporizadorRef = useRef(null);

  const [formulario, setFormulario] = useState({
    correo: "",
    contrasena: "",
    documento: "",
    nombres: "",
    apellidos: ""
  });

  const [error, setError] = useState("");
  const [exito, setExito] = useState("");
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    return () => {
      if (temporizadorRef.current) {
        clearTimeout(temporizadorRef.current);
      }
    };
  }, []);

  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setFormulario((actual) => ({
      ...actual,
      [name]: value
    }));
  };

  const validarFormulario = (datos) => {
    if (
      !datos.correo ||
      !datos.contrasena ||
      !datos.documento ||
      !datos.nombres ||
      !datos.apellidos
    ) {
      return "Todos los campos son obligatorios.";
    }

    if (datos.contrasena.length < 8) {
      return "La contraseña debe tener al menos 8 caracteres.";
    }

    if (datos.documento.length > 30) {
      return "El documento no puede superar los 30 caracteres.";
    }

    if (datos.nombres.length > 100 || datos.apellidos.length > 100) {
      return "Los nombres y apellidos no pueden superar los 100 caracteres.";
    }

    if (datos.correo.length > 150) {
      return "El correo no puede superar los 150 caracteres.";
    }

    return "";
  };

  const obtenerMensajeError = (err) => {
    const respuesta = err.response?.data;

    if (respuesta?.errors) {
      const primerError = Object.values(respuesta.errors).flat()[0];

      if (primerError) return primerError;
    }

    return (
      respuesta?.mensaje ||
      respuesta?.title ||
      err.message ||
      "No fue posible registrar la cuenta."
    );
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();

    if (cargando || exito) return;

    setError("");
    setExito("");

    const datos = {
      correo: formulario.correo.trim(),
      contrasena: formulario.contrasena,
      documento: formulario.documento.trim(),
      nombres: formulario.nombres.trim(),
      apellidos: formulario.apellidos.trim()
    };

    const mensajeValidacion = validarFormulario(datos);

    if (mensajeValidacion) {
      setError(mensajeValidacion);
      return;
    }

    try {
      setCargando(true);

      const respuesta = await registrarEstudiante(datos);

      if (respuesta?.exito === false) {
        throw new Error(
          respuesta.mensaje || "No fue posible registrar la cuenta."
        );
      }

      if (!respuesta?.mensaje && !respuesta?.datos) {
        throw new Error("El servidor devolvió una respuesta inesperada.");
      }

      setExito(
        respuesta.mensaje || "Tu cuenta fue registrada correctamente."
      );

      setFormulario({
        correo: "",
        contrasena: "",
        documento: "",
        nombres: "",
        apellidos: ""
      });

      temporizadorRef.current = setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1500);

    } catch (err) {
      console.error("Error al registrar estudiante:", err);
      setError(obtenerMensajeError(err));

    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card registro-card">

        <button
          type="button"
          className="registro-volver"
          onClick={() => navigate("/login")}
        >
          <ArrowLeft size={17} />
          Volver al inicio de sesión
        </button>

        <div className="login-brand">
          <div className="login-logo">
            <GraduationCap size={30} />
          </div>

          <h1>EduSystem</h1>
          <p>Portal académico</p>
        </div>

        <div className="login-heading">
          <h2>Crear cuenta de estudiante</h2>
          <p>Completa tus datos para registrarte.</p>
        </div>

        <form onSubmit={manejarEnvio}>
          <div className="form-group">
            <label htmlFor="documento">Documento</label>

            <div className="login-input">
              <IdCard size={18} />

              <input
                id="documento"
                type="text"
                name="documento"
                placeholder="Número de documento"
                value={formulario.documento}
                onChange={manejarCambio}
                maxLength={30}
                autoComplete="off"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="nombres">Nombres</label>

            <div className="login-input">
              <User size={18} />

              <input
                id="nombres"
                type="text"
                name="nombres"
                placeholder="Tus nombres"
                value={formulario.nombres}
                onChange={manejarCambio}
                maxLength={100}
                autoComplete="given-name"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="apellidos">Apellidos</label>

            <div className="login-input">
              <User size={18} />

              <input
                id="apellidos"
                type="text"
                name="apellidos"
                placeholder="Tus apellidos"
                value={formulario.apellidos}
                onChange={manejarCambio}
                maxLength={100}
                autoComplete="family-name"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="correo">Correo electrónico</label>

            <div className="login-input">
              <Mail size={18} />

              <input
                id="correo"
                type="email"
                name="correo"
                placeholder="correo@ejemplo.com"
                value={formulario.correo}
                onChange={manejarCambio}
                maxLength={150}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="contrasena">Contraseña</label>

            <div className="login-input">
              <Lock size={18} />

              <input
                id="contrasena"
                type="password"
                name="contrasena"
                placeholder="Mínimo 8 caracteres"
                value={formulario.contrasena}
                onChange={manejarCambio}
                minLength={8}
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          {exito && (
            <div className="registro-exito" role="status">
              {exito}
              <p>Serás redirigido al inicio de sesión.</p>
            </div>
          )}

          <button
            className="login-submit"
            type="submit"
            disabled={cargando || Boolean(exito)}
          >
            {cargando ? "Registrando..." : "Crear cuenta"}
          </button>
        </form>

        <div className="login-footer">
          ¿Ya tienes una cuenta?

          <button
            type="button"
            onClick={() => navigate("/login")}
          >
            Iniciar sesión
          </button>
        </div>

      </div>
    </div>
  );
}

export default Registro;
