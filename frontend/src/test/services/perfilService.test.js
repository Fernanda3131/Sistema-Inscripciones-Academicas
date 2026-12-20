
import { beforeEach, describe, expect, it, vi } from "vitest";

import api from "../../services/api";

import {
  obtenerMiPerfil,
  actualizarMiPerfil,
} from "../../services/perfilService";

vi.mock("../../services/api", () => ({
  default: {
    get: vi.fn(),
    put: vi.fn(),
  },
}));

describe("perfilService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("obtenerMiPerfil", () => {
    it("debe consultar el perfil del estudiante autenticado", async () => {
      const respuestaBackend = {
        exito: true,
        mensaje: "Perfil consultado correctamente",
        datos: {
          documento: "123456789",
          nombres: "Ana",
          apellidos: "Gómez",
          correo: "ana@prueba.com",
        },
      };

      api.get.mockResolvedValue({
        data: respuestaBackend,
      });

      const resultado = await obtenerMiPerfil();

      expect(api.get).toHaveBeenCalledWith(
        "/Estudiantes/mi-perfil"
      );

      expect(resultado).toEqual(respuestaBackend);
    });

    it("debe propagar los errores del servidor", async () => {
      const error = new Error("Error al consultar el perfil");

      api.get.mockRejectedValue(error);

      await expect(obtenerMiPerfil()).rejects.toBe(error);
    });
  });

  describe("actualizarMiPerfil", () => {
    it("debe enviar los datos personales y la fotografía", async () => {
      const foto = new File(
        ["contenido de prueba"],
        "fotografia.png",
        { type: "image/png" }
      );

      const datos = {
        documento: "123456789",
        nombres: "Ana",
        apellidos: "Gómez",
        foto,
      };

      const respuestaBackend = {
        exito: true,
        mensaje: "Perfil actualizado correctamente",
        datos: {
          documento: "123456789",
          nombres: "Ana",
          apellidos: "Gómez",
        },
      };

      api.put.mockResolvedValue({
        data: respuestaBackend,
      });

      const resultado = await actualizarMiPerfil(datos);

      expect(api.put).toHaveBeenCalledTimes(1);
      expect(api.put).toHaveBeenCalledWith(
        "/Estudiantes/mi-perfil",
        expect.any(FormData)
      );

      const formulario = api.put.mock.calls[0][1];

      expect(formulario.get("Documento")).toBe("123456789");
      expect(formulario.get("Nombres")).toBe("Ana");
      expect(formulario.get("Apellidos")).toBe("Gómez");
      expect(formulario.get("Foto")).toBeInstanceOf(File);
      expect(formulario.get("Foto").name).toBe("fotografia.png");

      expect(resultado).toEqual(respuestaBackend);
    });

    it("debe enviar los datos personales sin fotografía cuando no se proporciona un archivo", async () => {
      const datos = {
        documento: "123456789",
        nombres: "Ana",
        apellidos: "Gómez",
        foto: null,
      };

      const respuestaBackend = {
        exito: true,
        mensaje: "Perfil actualizado correctamente",
        datos: null,
      };

      api.put.mockResolvedValue({
        data: respuestaBackend,
      });

      const resultado = await actualizarMiPerfil(datos);

      expect(api.put).toHaveBeenCalledWith(
        "/Estudiantes/mi-perfil",
        expect.any(FormData)
      );

      const formulario = api.put.mock.calls[0][1];

      expect(formulario.get("Documento")).toBe("123456789");
      expect(formulario.get("Nombres")).toBe("Ana");
      expect(formulario.get("Apellidos")).toBe("Gómez");
      expect(formulario.get("Foto")).toBeNull();

      expect(resultado).toEqual(respuestaBackend);
    });

    it("debe propagar los errores del servidor", async () => {
      const error = new Error("Error al actualizar el perfil");

      api.put.mockRejectedValue(error);

      await expect(
        actualizarMiPerfil({
          documento: "123456789",
          nombres: "Ana",
          apellidos: "Gómez",
          foto: null,
        })
      ).rejects.toBe(error);
    });
  });
});
