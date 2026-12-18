
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const token = sessionStorage.getItem("token");
    const rol = sessionStorage.getItem("rol");
    const usuarioId = sessionStorage.getItem("usuarioId");
    const correo = sessionStorage.getItem("correo");

    if (!token || !rol || !usuarioId || !correo) {
      return null;
    }

    return {
      token,
      rol,
      usuarioId,
      correo
    };
  });

  const iniciarSesion = (datosUsuario) => {
    if (
      !datosUsuario?.token ||
      !datosUsuario?.rol ||
      !datosUsuario?.usuarioId ||
      !datosUsuario?.correo
    ) {
      throw new Error("Los datos de sesión están incompletos.");
    }

    const nuevaSesion = {
      token: datosUsuario.token,
      rol: datosUsuario.rol,
      usuarioId: datosUsuario.usuarioId,
      correo: datosUsuario.correo
    };

    sessionStorage.setItem("token", nuevaSesion.token);
    sessionStorage.setItem("rol", nuevaSesion.rol);
    sessionStorage.setItem("usuarioId", String(nuevaSesion.usuarioId));
    sessionStorage.setItem("correo", nuevaSesion.correo);

    setUsuario(nuevaSesion);
  };

  const cerrarSesion = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("rol");
    sessionStorage.removeItem("usuarioId");
    sessionStorage.removeItem("correo");

    setUsuario(null);
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        autenticado: Boolean(usuario?.token),
        iniciarSesion,
        cerrarSesion
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error(
      "useAuth debe utilizarse dentro de AuthProvider"
    );
  }

  return contexto;
}
