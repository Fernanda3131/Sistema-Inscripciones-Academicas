
using SistemaInscripciones.API.Modules.Profesores.DTOs;

namespace SistemaInscripciones.API.Modules.Profesores.Services;

public interface IProfesorService
{
    Task<ProfesorResponse> CrearAsync(CrearProfesorRequest request);

    Task<List<ProfesorResponse>> ObtenerTodosAsync();

    Task<ProfesorResponse?> ObtenerPorIdAsync(int profesorId);

    Task<ProfesorResponse?> ActualizarAsync(
        int profesorId,
        ActualizarPerfilProfesorRequest request);

    Task<bool> CambiarEstadoAsync(int profesorId, bool activo);

    Task<ProfesorResponse?> ObtenerMiPerfilAsync(int usuarioId);

    Task<ProfesorResponse?> ActualizarMiPerfilAsync(
    int usuarioId,
    ActualizarPerfilProfesorRequest request);
}
