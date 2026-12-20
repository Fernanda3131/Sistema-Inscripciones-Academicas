
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using SistemaInscripciones.API.Common.DTOs;
using SistemaInscripciones.API.Modules.Estudiantes.DTOs;
using SistemaInscripciones.API.Modules.Estudiantes.Services;

namespace SistemaInscripciones.API.Modules.Estudiantes;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "SoloEstudiantes")]
public class EstudiantesController : ControllerBase
{
    private readonly IEstudianteService _estudianteService;

    public EstudiantesController(IEstudianteService estudianteService)
    {
        _estudianteService = estudianteService;
    }

    // Obtener el perfil del estudiante autenticado.
    [HttpGet("mi-perfil")]
    public async Task<IActionResult> ObtenerMiPerfil()
    {
        var identificador = User.FindFirstValue(
            ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue("sub");

        if (!int.TryParse(identificador, out int usuarioId))
        {
            return Unauthorized(new ApiResponse<object>(
                false,
                "No se pudo identificar al usuario."
            ));
        }

        var perfil = await _estudianteService
            .ObtenerPerfilAsync(usuarioId);

        if (perfil is null)
        {
            return NotFound(new ApiResponse<object>(
                false,
                "No se encontró el perfil del estudiante."
            ));
        }

        return Ok(new ApiResponse<EstudiantePerfilResponse>(
            true,
            "Perfil consultado correctamente.",
            perfil
        ));
    }

    // Actualizar los datos personales y la fotografía.
    [HttpPut("mi-perfil")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> ActualizarMiPerfil(
        [FromForm] ActualizarPerfilRequest request)
    {
        var identificador = User.FindFirstValue(
            ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue("sub");

        if (!int.TryParse(identificador, out int usuarioId))
        {
            return Unauthorized(new ApiResponse<object>(
                false,
                "No se pudo identificar al usuario."
            ));
        }

        try
        {
            var perfil = await _estudianteService
                .ActualizarPerfilAsync(usuarioId, request);

            if (perfil is null)
            {
                return NotFound(new ApiResponse<object>(
                    false,
                    "No se encontró el perfil del estudiante."
                ));
            }

            return Ok(new ApiResponse<EstudiantePerfilResponse>(
                true,
                "Perfil actualizado correctamente.",
                perfil
            ));
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new ApiResponse<object>(
                false,
                ex.Message
            ));
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new ApiResponse<object>(
                false,
                ex.Message
            ));
        }
    }

    // Consultar el directorio de otros estudiantes.
    [HttpGet]
    public async Task<IActionResult> ObtenerDirectorio(
        [FromQuery] int pagina = 1,
        [FromQuery] int tamanoPagina = 10,
        [FromQuery] string? busqueda = null)
    {
        var identificador = User.FindFirstValue(
            ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue("sub");

        if (!int.TryParse(identificador, out int usuarioId))
        {
            return Unauthorized(new ApiResponse<object>(
                false,
                "No se pudo identificar al usuario."
            ));
        }

        if (pagina < 1 || tamanoPagina < 1 || tamanoPagina > 50)
        {
            return BadRequest(new ApiResponse<object>(
                false,
                "La página debe ser mayor que cero y el tamaño de página debe estar entre 1 y 50."
            ));
        }

        var resultado = await _estudianteService
            .ObtenerDirectorioAsync(
                usuarioId,
                pagina,
                tamanoPagina,
                busqueda);

        return Ok(new ApiResponse<object>(
            true,
            "Directorio de estudiantes consultado correctamente.",
            resultado
        ));
    }
}
