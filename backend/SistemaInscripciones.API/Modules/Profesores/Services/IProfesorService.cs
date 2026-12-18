using SistemaInscripciones.API.Modules.Profesores.DTOs;

namespace SistemaInscripciones.API.Modules.Profesores.Services;

public interface IProfesorService
{
    Task<ProfesorResponse> CrearAsync(CrearProfesorRequest request);
    Task<List<ProfesorResponse>> ObtenerTodosAsync();

    Task<ProfesorResponse?> ObtenerPorIdAsync(int profesorId);

    Task<ProfesorResponse?> ActualizarAsync(
        int profesorId,
        ActualizarProfesorRequest request);

    Task<bool> DesactivarAsync(int profesorId);
}