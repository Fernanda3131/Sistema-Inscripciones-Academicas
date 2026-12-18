
using SistemaInscripciones.API.Modules.Estudiantes.DTOs;

namespace SistemaInscripciones.API.Modules.Estudiantes;

public interface IEstudianteService
{
    Task<EstudiantePerfilResponse?> ObtenerPerfilAsync(
        int usuarioId);

    Task<EstudiantePerfilResponse?> ActualizarPerfilAsync(
        int usuarioId,
        ActualizarPerfilRequest request);
}
