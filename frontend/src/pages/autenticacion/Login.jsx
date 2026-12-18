
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, Mail, Lock } from "lucide-react";

import { iniciarSesion } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { iniciarSesion: guardarSesion } = useAuth();

  const [formulario, setFormulario] = useState({
    correo: "",
    contrasena: ""
  });

  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setFormulario((actual) => ({
      ...actual,
      [name]: value
    }));
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setError("");

    if (!formulario.correo.trim() || !formulario.contrasena) {
      setError("Completa todos los campos.");
      return;
    }

    try {
      setCargando(true);

      const respuesta = await iniciarSesion({
        correo: formulario.correo.trim(),
        contrasena: formulario.contrasena
      });

      const usuario = respuesta.datos;

      // Validar que la respuesta esté completa.
      if (
        !usuario?.token ||
        !usuario?.rol ||
        !usuario?.usuarioId ||
        !usuario?.correo
      ) {
        throw new Error("La respuesta del servidor está incompleta.");
      }

      // Validar el rol antes de guardar la sesión.
      const rutasPorRol = {
        Estudiante: "/estudiante",
        Profesor: "/profesor",
        Administrador: "/administrador"
      };

      const rutaDestino = rutasPorRol[usuario.rol];

      if (!rutaDestino) {
        throw new Error("El usuario tiene un rol no reconocido.");
      }

      // Guardar sesión únicamente después de validar los datos.
      guardarSesion(usuario);

      // Redireccionar según el rol.
      navigate(rutaDestino, { replace: true });

    } catch (err) {
      console.error("Error al iniciar sesión:", err);

      setError(
        err.response?.data?.mensaje ||
        err.message ||
        "No fue posible iniciar sesión."
      );

    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-brand">
          <div className="login-logo">
            <GraduationCap size={30} />
          </div>

          <h1>EduSystem</h1>
          <p>Portal académico</p>
        </div>

        <div className="login-heading">
          <h2>Bienvenido nuevamente</h2>
          <p>Ingresa tus credenciales para continuar.</p>
        </div>

        <form onSubmit={manejarEnvio}>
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
                autoComplete="username"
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
                placeholder="Ingresa tu contraseña"
                value={formulario.contrasena}
                onChange={manejarCambio}
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <button
            className="login-submit"
            type="submit"
            disabled={cargando}
          >
            {cargando ? "Iniciando sesión..." : "Iniciar sesión"}
          </button>
        </form>

        <div className="login-footer">
          ¿Aún no tienes una cuenta?

          <button
            type="button"
            onClick={() => navigate("/registro")}
          >
            Regístrate
          </button>
        </div>

      </div>
    </div>
  );
}

export default Login;
