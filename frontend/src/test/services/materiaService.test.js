
import { beforeEach, describe, expect, it, vi } from "vitest";

import api from "../../services/api";

import {
  obtenerMaterias,
  obtenerMateriaPorId,
} from "../../services/materiaService";

vi.mock("../../services/api", () => ({
  default: {
    get: vi.fn(),
  },
}));

describe("materiaService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("obtenerMaterias", () => {
    it("debe consultar todas las materias", async () => {
      const respuestaBackend = {
        exito: true,
        mensaje: "Materias consultadas correctamente",
        datos: [
          {
            materiaId: 1,
            nombre: "Programación",
            descripcion: "Fundamentos de programación",
          },
          {
            materiaId: 2,
            nombre: "Bases de datos",
            descripcion: "Introducción a SQL Server",
          },
        ],
      };

      api.get.mockResolvedValue({
        data: respuestaBackend,
      });

      const resultado = await obtenerMaterias();

      expect(api.get).toHaveBeenCalledWith("/Materias");
      expect(resultado).toEqual(respuestaBackend);
    });

    it("debe propagar los errores del servidor", async () => {
      const error = new Error("Error al consultar las materias");

      api.get.mockRejectedValue(error);

      await expect(obtenerMaterias()).rejects.toBe(error);
    });
  });

  describe("obtenerMateriaPorId", () => {
    it("debe consultar una materia por su identificador", async () => {
      const materiaId = 5;

      const respuestaBackend = {
        exito: true,
        mensaje: "Materia encontrada",
        datos: {
          materiaId: 5,
          nombre: "Ingeniería de software",
          descripcion: "Análisis y diseño de software",
        },
      };

      api.get.mockResolvedValue({
        data: respuestaBackend,
      });

      const resultado = await obtenerMateriaPorId(materiaId);

      expect(api.get).toHaveBeenCalledWith("/Materias/5");
      expect(resultado).toEqual(respuestaBackend);
    });

    it("debe propagar los errores del servidor", async () => {
      const error = new Error("Materia no encontrada");

      api.get.mockRejectedValue(error);

      await expect(obtenerMateriaPorId(5)).rejects.toBe(error);
    });
  });
});
