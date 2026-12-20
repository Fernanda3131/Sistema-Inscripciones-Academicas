using SistemaInscripciones.API.Modules.Estudiantes.DTOs;

namespace SistemaInscripciones.API.Modules.Estudiantes.Services;

public interface IAdministracionEstudiantesService
{
    Task<EstudianteAdministracionResponse> ObtenerEstudiantesAsync(
        int pagina,
        int tamanoPagina,
        string? busqueda);

    Task<EstudianteAdministracionDetalleResponse?> ObtenerDetalleAsync(
        int estudianteId);

    Task<bool> CambiarEstadoAsync(
        int estudianteId,
        bool activo);

    Task<bool> ActualizarAsync(
    int estudianteId,
    ActualizarEstudianteAdministracionRequest request);
}