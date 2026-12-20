using SistemaInscripciones.API.Modules.Inscripciones.DTOs;

namespace SistemaInscripciones.API.Modules.Inscripciones.Services;

public interface IInscripcionService
{
    Task<InscripcionResponse> CrearAsync(
        int usuarioId,
        CrearInscripcionRequest request);

    Task<List<InscripcionResponse>> ObtenerMisInscripcionesAsync(
        int usuarioId
    );

    Task<InscripcionResponse?> ObtenerPorIdAsync(
        int usuarioId,
        int inscripcionId);

    Task<bool> CancelarAsync(
        int usuarioId,
        int inscripcionId
    );

    Task<List<CompaneroResponse>> ObtenerCompanerosAsync(
        int usuarioId,
        int MateriaId
    );

    Task<List<CompaneroResponse>>
    ObtenerEstudiantesPorMateriaProfesorAsync(
        int usuarioId,
        int materiaId);
}