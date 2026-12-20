
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SistemaInscripciones.API.Common.DTOs;
using SistemaInscripciones.API.Modules.Inscripciones.DTOs;
using SistemaInscripciones.API.Modules.Inscripciones.Services;

namespace SistemaInscripciones.API.Modules.Inscripciones;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class InscripcionesController : ControllerBase
{
    private readonly IInscripcionService _inscripcionService;

    public InscripcionesController(IInscripcionService inscripcionService)
    {
        _inscripcionService = inscripcionService;
    }

    private int ObtenerUsuarioId()
    {
        var usuarioIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst("sub")?.Value;

        if (!int.TryParse(usuarioIdClaim, out int usuarioId))
        {
            throw new UnauthorizedAccessException(
                "No se pudo identificar al usuario autenticado.");
        }

        return usuarioId;
    }

    // POST: api/Inscripciones
    [HttpPost]
    [Authorize(Policy = "SoloEstudiantes")]
    [ProducesResponseType(
        typeof(ApiResponse<InscripcionResponse>),
        StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Crear(
        [FromBody] CrearInscripcionRequest request)
    {
        try
        {
            int usuarioId = ObtenerUsuarioId();

            var resultado = await _inscripcionService.CrearAsync(
                usuarioId,
                request);

            return CreatedAtAction(
                nameof(ObtenerPorId),
                new { id = resultado.InscripcionId },
                new ApiResponse<InscripcionResponse>(
                    true,
                    "Inscripción creada correctamente.",
                    resultado
                )
            );
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new ApiResponse<object>(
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
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(new ApiResponse<object>(
                false,
                ex.Message
            ));
        }
    }

    // GET: api/Inscripciones/mis-inscripciones
    [HttpGet("mis-inscripciones")]
    [Authorize(Policy = "SoloEstudiantes")]
    [ProducesResponseType(
        typeof(ApiResponse<List<InscripcionResponse>>),
        StatusCodes.Status200OK)]
    public async Task<IActionResult> ObtenerMisInscripciones()
    {
        int usuarioId = ObtenerUsuarioId();

        var resultado =
            await _inscripcionService.ObtenerMisInscripcionesAsync(usuarioId);

        return Ok(new ApiResponse<List<InscripcionResponse>>(
            true,
            "Inscripciones consultadas correctamente.",
            resultado
        ));
    }

    // GET: api/Inscripciones/5
    [HttpGet("{id:int}")]
    [Authorize(Policy = "SoloEstudiantes")]
    [ProducesResponseType(
        typeof(ApiResponse<InscripcionResponse>),
        StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ObtenerPorId(int id)
    {
        if (id <= 0)
        {
            return BadRequest(new ApiResponse<object>(
                false,
                "El ID de la inscripción no es válido."
            ));
        }

        int usuarioId = ObtenerUsuarioId();

        var resultado = await _inscripcionService.ObtenerPorIdAsync(
            usuarioId,
            id);

        if (resultado is null)
        {
            return NotFound(new ApiResponse<object>(
                false,
                "No se encontró la inscripción solicitada."
            ));
        }

        return Ok(new ApiResponse<InscripcionResponse>(
            true,
            "Inscripción consultada correctamente.",
            resultado
        ));
    }

    // GET: api/Inscripciones/5/companeros
    [HttpGet("{materiaId:int}/companeros")]
    [Authorize(Policy = "SoloEstudiantes")]
    [ProducesResponseType(
        typeof(ApiResponse<List<CompaneroResponse>>),
        StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ObtenerCompaneros(int materiaId)
    {
        if (materiaId <= 0)
        {
            return BadRequest(new ApiResponse<object>(
                false,
                "El ID de la materia no es válido."
            ));
        }

        try
        {
            int usuarioId = ObtenerUsuarioId();

            var resultado = await _inscripcionService
                .ObtenerCompanerosAsync(usuarioId, materiaId);

            return Ok(new ApiResponse<List<CompaneroResponse>>(
                true,
                "Compañeros consultados correctamente.",
                resultado
            ));
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new ApiResponse<object>(
                false,
                ex.Message
            ));
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(
                StatusCodes.Status403Forbidden,
                new ApiResponse<object>(
                    false,
                    ex.Message
                )
            );
        }
    }

    // DELETE: api/Inscripciones/5
    [HttpDelete("{id:int}")]
    [Authorize(Policy = "SoloEstudiantes")]
    [ProducesResponseType(
        typeof(ApiResponse<object>),
        StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Cancelar(int id)
    {
        if (id <= 0)
        {
            return BadRequest(new ApiResponse<object>(
                false,
                "El ID de la inscripción no es válido."
            ));
        }

        int usuarioId = ObtenerUsuarioId();

        bool cancelada = await _inscripcionService.CancelarAsync(
            usuarioId,
            id);

        if (!cancelada)
        {
            return NotFound(new ApiResponse<object>(
                false,
                "No se encontró la inscripción o no te pertenece."
            ));
        }

        return Ok(new ApiResponse<object>(
            true,
            "Inscripción cancelada correctamente."
        ));
    }

    // GET: api/Inscripciones/materia/5/estudiantes
    [HttpGet("materia/{materiaId:int}/estudiantes")]
    [Authorize(Roles = "Profesor")]
    [ProducesResponseType(
        typeof(ApiResponse<List<CompaneroResponse>>),
        StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ObtenerEstudiantesPorMateria(
        int materiaId)
    {
        if (materiaId <= 0)
        {
            return BadRequest(new ApiResponse<object>(
                false,
                "El ID de la materia no es válido."
            ));
        }

        try
        {
            int usuarioId = ObtenerUsuarioId();

            var resultado = await _inscripcionService
                .ObtenerEstudiantesPorMateriaProfesorAsync(
                    usuarioId,
                    materiaId);

            return Ok(new ApiResponse<List<CompaneroResponse>>(
                true,
                "Estudiantes consultados correctamente.",
                resultado
            ));
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new ApiResponse<object>(
                false,
                ex.Message
            ));
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(
                StatusCodes.Status403Forbidden,
                new ApiResponse<object>(
                    false,
                    ex.Message
                )
            );
        }
    }
}
