
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SistemaInscripciones.API.Modules.Inscripciones.DTOs;
using SistemaInscripciones.API.Modules.Inscripciones.Services;

namespace SistemaInscripciones.API.Modules.Inscripciones;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "SoloEstudiantes")]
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
    [ProducesResponseType(typeof(InscripcionResponse), StatusCodes.Status201Created)]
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
                resultado);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { mensaje = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { mensaje = ex.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(new { mensaje = ex.Message });
        }
    }

    // GET: api/Inscripciones/mis-inscripciones
    [HttpGet("mis-inscripciones")]
    [ProducesResponseType(typeof(List<InscripcionResponse>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ObtenerMisInscripciones()
    {
        int usuarioId = ObtenerUsuarioId();

        var resultado =
            await _inscripcionService.ObtenerMisInscripcionesAsync(usuarioId);

        return Ok(resultado);
    }

    // GET: api/Inscripciones/5
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(InscripcionResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ObtenerPorId(int id)
    {
        int usuarioId = ObtenerUsuarioId();

        var resultado = await _inscripcionService.ObtenerPorIdAsync(
            usuarioId,
            id);

        if (resultado is null)
        {
            return NotFound(new
            {
                mensaje = "No se encontró la inscripción solicitada."
            });
        }

        return Ok(resultado);
    }


    // GET: api/Inscripciones/5/companeros
    [HttpGet("{materiaId:int}/companeros")]
    [ProducesResponseType(typeof(List<CompaneroResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ObtenerCompaneros(int materiaId)
    {
        if (materiaId <= 0)
            return BadRequest(new
            {
                mensaje = "El ID de la materia no es válido."
            });

        try
        {
            int usuarioId = ObtenerUsuarioId();

            var resultado = await _inscripcionService
                .ObtenerCompanerosAsync(usuarioId, materiaId);

            return Ok(resultado);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { mensaje = ex.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(403, new { mensaje = ex.Message });
        }
    }

    // DELETE: api/Inscripciones/5
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Cancelar(int id)
    {
        int usuarioId = ObtenerUsuarioId();

        bool cancelada = await _inscripcionService.CancelarAsync(
            usuarioId,
            id);

        if (!cancelada)
        {
            return NotFound(new
            {
                mensaje = "No se encontró la inscripción o no te pertenece."
            });
        }

        return NoContent();
    }
}
