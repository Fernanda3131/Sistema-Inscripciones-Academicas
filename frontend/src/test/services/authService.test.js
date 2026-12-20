import { beforeEach, describe, expect, it, vi } from "vitest";

import api from "../../services/api";

import {
  iniciarSesion,
  registrarEstudiante,
} from "../../services/authService";

vi.mock("../../services/api", () => ({
  default: {
    post: vi.fn(),
  },
}));

describe("authService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("iniciarSesion", () => {
    it("debe enviar las credenciales al endpoint de login", async () => {
      const credenciales = {
        correo: "estudiante@prueba.com",
        contrasena: "ClavePrueba123",
      };

      const respuestaBackend = {
        mensaje: "Inicio de sesión exitoso",
        datos: {
          usuarioId: 1,
          correo: "estudiante@prueba.com",
          rol: "Estudiante",
          token: "token-de-prueba",
        },
      };

      api.post.mockResolvedValue({
        data: respuestaBackend,
      });

      const resultado = await iniciarSesion(credenciales);

      expect(api.post).toHaveBeenCalledWith(
        "/Autenticacion/login",
        credenciales
      );

      expect(resultado).toEqual(respuestaBackend);
    });

    it("debe propagar los errores del servidor", async () => {
      const error = new Error("Error al iniciar sesión");

      api.post.mockRejectedValue(error);

      await expect(
        iniciarSesion({
          correo: "estudiante@prueba.com",
          contrasena: "ClavePrueba123",
        })
      ).rejects.toBe(error);
    });
  });

  describe("registrarEstudiante", () => {
    it("debe enviar los datos al endpoint de registro", async () => {
      const datos = {
        documento: "123456789",
        nombres: "Ana",
        apellidos: "Gómez",
        correo: "ana@prueba.com",
        contrasena: "ClavePrueba123",
      };

      const respuestaBackend = {
        mensaje: "Estudiante registrado correctamente",
        datos: {
          usuarioId: 2,
        },
      };

      api.post.mockResolvedValue({
        data: respuestaBackend,
      });

      const resultado = await registrarEstudiante(datos);

      expect(api.post).toHaveBeenCalledWith(
        "/Autenticacion/registro-estudiante",
        datos
      );

      expect(resultado).toEqual(respuestaBackend);
    });

    it("debe propagar los errores del servidor", async () => {
      const error = new Error("Error al registrar estudiante");

      api.post.mockRejectedValue(error);

      await expect(
        registrarEstudiante({
          documento: "123456789",
          nombres: "Ana",
        })
      ).rejects.toBe(error);
    });
  });
});
