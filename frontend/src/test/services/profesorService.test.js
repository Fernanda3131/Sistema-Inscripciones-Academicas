
import { beforeEach, describe, expect, it, vi } from "vitest";

import api from "../../services/api";

import {
  obtenerMisMaterias,
  obtenerMateriaPorId,
  obtenerEstudiantesPorMateria,
  obtenerMiPerfil,
  actualizarMiPerfil,
} from "../../services/profesorService";

vi.mock("../../services/api", () => ({
  default: {
    get: vi.fn(),
    put: vi.fn(),
  },
}));

describe("profesorService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("obtenerMisMaterias", () => {
    it("debe consultar las materias asignadas al profesor", async () => {
      const respuestaBackend = {
        exito: true,
        mensaje: "Materias consultadas correctamente",
        datos: [
          {
            materiaId: 1,
            nombre: "Programación",
          },
        ],
      };

      api.get.mockResolvedValue({ data: respuestaBackend });

      const resultado = await obtenerMisMaterias();

      expect(api.get).toHaveBeenCalledWith("/Materias/mis-materias");
      expect(resultado).toEqual(respuestaBackend);
    });

    it("debe propagar los errores del servidor", async () => {
      const error = new Error("Error al consultar materias");

      api.get.mockRejectedValue(error);

      await expect(obtenerMisMaterias()).rejects.toBe(error);
    });
  });

  describe("obtenerMateriaPorId", () => {
    it("debe consultar el detalle de una materia por su identificador", async () => {
      const respuestaBackend = {
        exito: true,
        mensaje: "Materia encontrada",
        datos: {
          materiaId: 5,
          nombre: "Bases de datos",
        },
      };

      api.get.mockResolvedValue({ data: respuestaBackend });

      const resultado = await obtenerMateriaPorId(5);

      expect(api.get).toHaveBeenCalledWith("/Materias/5");
      expect(resultado).toEqual(respuestaBackend);
    });

    it("debe propagar los errores del servidor", async () => {
      const error = new Error("Materia no encontrada");

      api.get.mockRejectedValue(error);

      await expect(obtenerMateriaPorId(5)).rejects.toBe(error);
    });
  });

  describe("obtenerEstudiantesPorMateria", () => {
    it("debe consultar los estudiantes inscritos en una materia", async () => {
      const respuestaBackend = {
        exito: true,
        mensaje: "Estudiantes consultados correctamente",
        datos: [
          {
            estudianteId: 1,
            nombres: "Ana",
            apellidos: "Gómez",
          },
        ],
      };

      api.get.mockResolvedValue({ data: respuestaBackend });

      const resultado = await obtenerEstudiantesPorMateria(8);

      expect(api.get).toHaveBeenCalledWith(
        "/Inscripciones/materia/8/estudiantes"
      );

      expect(resultado).toEqual(respuestaBackend);
    });

    it("debe propagar los errores del servidor", async () => {
      const error = new Error("Error al consultar estudiantes");

      api.get.mockRejectedValue(error);

      await expect(
        obtenerEstudiantesPorMateria(8)
      ).rejects.toBe(error);
    });
  });

  describe("obtenerMiPerfil", () => {
    it("debe consultar el perfil del profesor autenticado", async () => {
      const respuestaBackend = {
        exito: true,
        mensaje: "Perfil consultado correctamente",
        datos: {
          documento: "123456789",
          nombres: "Carlos",
          apellidos: "Pérez",
          correo: "carlos@prueba.com",
          descripcionPerfil: "Profesor de programación",
        },
      };

      api.get.mockResolvedValue({ data: respuestaBackend });

      const resultado = await obtenerMiPerfil();

      expect(api.get).toHaveBeenCalledWith(
        "/Profesores/mi-perfil"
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
    it("debe enviar los datos personales, la descripción y la fotografía", async () => {
      const foto = new File(
        ["contenido de prueba"],
        "perfil.png",
        { type: "image/png" }
      );

      const datos = {
        documento: "123456789",
        nombres: "Carlos",
        apellidos: "Pérez",
        correo: "carlos@prueba.com",
        descripcionPerfil: "Profesor de programación",
        foto,
      };

      const respuestaBackend = {
        exito: true,
        mensaje: "Perfil actualizado correctamente",
        datos: null,
      };

      api.put.mockResolvedValue({ data: respuestaBackend });

      const resultado = await actualizarMiPerfil(datos);

      expect(api.put).toHaveBeenCalledWith(
        "/Profesores/mi-perfil",
        expect.any(FormData)
      );

      const formulario = api.put.mock.calls[0][1];

      expect(formulario.get("Documento")).toBe("123456789");
      expect(formulario.get("Nombres")).toBe("Carlos");
      expect(formulario.get("Apellidos")).toBe("Pérez");
      expect(formulario.get("Correo")).toBe("carlos@prueba.com");
      expect(formulario.get("DescripcionPerfil")).toBe(
        "Profesor de programación"
      );
      expect(formulario.get("Foto")).toBeInstanceOf(File);
      expect(formulario.get("Foto").name).toBe("perfil.png");

      expect(resultado).toEqual(respuestaBackend);
    });

    it("debe enviar una descripción vacía cuando no se proporciona", async () => {
      const datos = {
        documento: "123456789",
        nombres: "Carlos",
        apellidos: "Pérez",
        correo: "carlos@prueba.com",
        descripcionPerfil: null,
        foto: null,
      };

      api.put.mockResolvedValue({
        data: { exito: true, mensaje: "Perfil actualizado" },
      });

      await actualizarMiPerfil(datos);

      const formulario = api.put.mock.calls[0][1];

      expect(formulario.get("DescripcionPerfil")).toBe("");
      expect(formulario.get("Foto")).toBeNull();
    });

    it("debe propagar los errores del servidor", async () => {
      const error = new Error("Error al actualizar el perfil");

      api.put.mockRejectedValue(error);

      await expect(
        actualizarMiPerfil({
          documento: "123456789",
          nombres: "Carlos",
          apellidos: "Pérez",
          correo: "carlos@prueba.com",
          descripcionPerfil: "",
          foto: null,
        })
      ).rejects.toBe(error);
    });
  });
});
