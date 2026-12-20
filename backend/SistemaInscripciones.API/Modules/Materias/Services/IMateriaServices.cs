
using SistemaInscripciones.API.Modules.Materias.DTOs;

namespace SistemaInscripciones.API.Modules.Materias;

public interface IMateriaService
{
    Task<MateriaResponse> CrearAsync(CrearMateriaRequest request);

    Task<List<MateriaResponse>> ObtenerTodasAsync();

    Task<MateriaResponse?> ObtenerPorIdAsync(int materiaId);

    Task<MateriaResponse?> ActualizarAsync(
        int materiaId,
        ActualizarMateriaRequest request);

    Task<bool> EliminarAsync(int materiaId);

    Task<List<MateriaResponse>> ObtenerMisMateriasAsync(int usuarioId);
    Task<MateriaResponse?> ObtenerPorIdProfesorAsync(
    int usuarioId,
    int materiaId);
}
