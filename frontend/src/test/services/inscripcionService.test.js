
import { beforeEach, describe, expect, it, vi } from "vitest";

import api from "../../services/api";

import {
  obtenerMisInscripciones,
  crearInscripcion,
  obtenerCompaneros,
  cancelarInscripcion,
} from "../../services/inscripcionService";

vi.mock("../../services/api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

describe("inscripcionService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("obtenerMisInscripciones", () => {
    it("debe consultar las inscripciones del estudiante autenticado", async () => {
      const respuestaBackend = {
        exito: true,
        mensaje: "Inscripciones consultadas correctamente",
        datos: [
          {
            inscripcionId: 1,
            materiaId: 5,
            nombreMateria: "Programación",
          },
        ],
      };

      api.get.mockResolvedValue({
        data: respuestaBackend,
      });

      const resultado = await obtenerMisInscripciones();

      expect(api.get).toHaveBeenCalledWith(
        "/Inscripciones/mis-inscripciones"
      );

      expect(resultado).toEqual(respuestaBackend);
    });

    it("debe propagar los errores del servidor", async () => {
      const error = new Error("Error al consultar inscripciones");

      api.get.mockRejectedValue(error);

      await expect(
        obtenerMisInscripciones()
      ).rejects.toBe(error);
    });
  });

  describe("crearInscripcion", () => {
    it("debe enviar el identificador de la materia al backend", async () => {
      const materiaId = 5;

      const respuestaBackend = {
        exito: true,
        mensaje: "Inscripción creada correctamente",
        datos: {
          inscripcionId: 10,
          materiaId: 5,
        },
      };

      api.post.mockResolvedValue({
        data: respuestaBackend,
      });

      const resultado = await crearInscripcion(materiaId);

      expect(api.post).toHaveBeenCalledWith(
        "/Inscripciones",
        { materiaId }
      );

      expect(resultado).toEqual(respuestaBackend);
    });

    it("debe propagar los errores del servidor", async () => {
      const error = new Error("No se pudo crear la inscripción");

      api.post.mockRejectedValue(error);

      await expect(
        crearInscripcion(5)
      ).rejects.toBe(error);
    });
  });

  describe("obtenerCompaneros", () => {
    it("debe consultar los compañeros de una materia", async () => {
      const materiaId = 5;

      const respuestaBackend = {
        exito: true,
        mensaje: "Compañeros consultados correctamente",
        datos: [
          {
            estudianteId: 1,
            nombres: "Ana",
            apellidos: "Gómez",
          },
        ],
      };

      api.get.mockResolvedValue({
        data: respuestaBackend,
      });

      const resultado = await obtenerCompaneros(materiaId);

      expect(api.get).toHaveBeenCalledWith(
        "/Inscripciones/5/companeros"
      );

      expect(resultado).toEqual(respuestaBackend);
    });

    it("debe propagar los errores del servidor", async () => {
      const error = new Error("Error al consultar compañeros");

      api.get.mockRejectedValue(error);

      await expect(
        obtenerCompaneros(5)
      ).rejects.toBe(error);
    });
  });

  describe("cancelarInscripcion", () => {
    it("debe enviar la solicitud para cancelar una inscripción", async () => {
      const inscripcionId = 10;

      const respuestaBackend = {
        exito: true,
        mensaje: "Inscripción cancelada correctamente",
        datos: null,
      };

      api.delete.mockResolvedValue({
        data: respuestaBackend,
      });

      const resultado = await cancelarInscripcion(inscripcionId);

      expect(api.delete).toHaveBeenCalledWith(
        "/Inscripciones/10"
      );

      expect(resultado).toEqual(respuestaBackend);
    });

    it("debe propagar los errores del servidor", async () => {
      const error = new Error("No se pudo cancelar la inscripción");

      api.delete.mockRejectedValue(error);

      await expect(
        cancelarInscripcion(10)
      ).rejects.toBe(error);
    });
  });
});
