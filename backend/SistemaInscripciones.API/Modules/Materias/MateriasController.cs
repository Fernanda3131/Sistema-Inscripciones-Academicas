using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SistemaInscripciones.API.Common.DTOs;
using SistemaInscripciones.API.Modules.Materias.DTOs;
using System.Security.Claims;

namespace SistemaInscripciones.API.Modules.Materias.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MateriasController : ControllerBase
{
    private const long TamanoMaximoSolicitud = 6 * 1024 * 1024;

    private readonly IMateriaService _materiaService;

    public MateriasController(IMateriaService materiaService)
    {
        _materiaService = materiaService;
    }

    // CREAR MATERIA
    [HttpPost]
    [Authorize(Policy = "SoloAdministradores")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(TamanoMaximoSolicitud)]
    [RequestFormLimits(MultipartBodyLengthLimit = TamanoMaximoSolicitud)]
    public async Task<IActionResult> Crear(
        [FromForm] CrearMateriaRequest request)
    {
        try
        {
            var resultado = await _materiaService.CrearAsync(request);

            return CreatedAtAction(
                nameof(ObtenerPorId),
                new { id = resultado.MateriaId },
                new ApiResponse<MateriaResponse>(
                    true,
                    "Materia creada correctamente.",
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
    }

    // OBTENER TODAS LAS MATERIAS
    [HttpGet]
    [Authorize(Roles = "Estudiante,Profesor,Administrador")]
    public async Task<IActionResult> ObtenerTodas()
    {
        var materias = await _materiaService.ObtenerTodasAsync();

        return Ok(new ApiResponse<List<MateriaResponse>>(
            true,
            "Materias consultadas correctamente.",
            materias
        ));
    }

    // OBTENER MATERIA POR ID
    [HttpGet("{id:int}")]
    [Authorize(Roles = "Estudiante,Profesor,Administrador")]
    public async Task<IActionResult> ObtenerPorId(int id)
    {
        if (id <= 0)
        {
            return BadRequest(new ApiResponse<object>(
                false,
                "El ID de la materia no es válido."
            ));
        }

        try
        {
            MateriaResponse? materia;

            if (User.IsInRole("Profesor"))
            {
                var usuarioIdClaim =
                    User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                    ?? User.FindFirst("sub")?.Value;

                if (!int.TryParse(usuarioIdClaim, out int usuarioId))
                {
                    return Unauthorized(new ApiResponse<object>(
                        false,
                        "No se pudo identificar al profesor autenticado."
                    ));
                }

                materia = await _materiaService.ObtenerPorIdProfesorAsync(
                    usuarioId,
                    id
                );
            }
            else
            {
                materia = await _materiaService.ObtenerPorIdAsync(id);
            }

            if (materia == null)
            {
                return NotFound(new ApiResponse<object>(
                    false,
                    "La materia no existe."
                ));
            }

            return Ok(new ApiResponse<MateriaResponse>(
                true,
                "Materia consultada correctamente.",
                materia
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

    // ACTUALIZAR MATERIA
    [HttpPut("{id:int}")]
    [Authorize(Policy = "SoloAdministradores")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(TamanoMaximoSolicitud)]
    [RequestFormLimits(MultipartBodyLengthLimit = TamanoMaximoSolicitud)]
    public async Task<IActionResult> Actualizar(
        int id,
        [FromForm] ActualizarMateriaRequest request)
    {
        if (id <= 0)
        {
            return BadRequest(new ApiResponse<object>(
                false,
                "El ID de la materia no es válido."
            ));
        }

        try
        {
            var resultado = await _materiaService.ActualizarAsync(
                id,
                request
            );

            if (resultado == null)
            {
                return NotFound(new ApiResponse<object>(
                    false,
                    "La materia no existe."
                ));
            }

            return Ok(new ApiResponse<MateriaResponse>(
                true,
                "Materia actualizada correctamente.",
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
        catch (InvalidOperationException ex)
        {
            return Conflict(new ApiResponse<object>(
                false,
                ex.Message
            ));
        }
    }

    // ELIMINAR MATERIA
    [HttpDelete("{id:int}")]
    [Authorize(Policy = "SoloAdministradores")]
    public async Task<IActionResult> Eliminar(int id)
    {
        if (id <= 0)
        {
            return BadRequest(new ApiResponse<object>(
                false,
                "El ID de la materia no es válido."
            ));
        }

        try
        {
            bool eliminado = await _materiaService.EliminarAsync(id);

            if (!eliminado)
            {
                return NotFound(new ApiResponse<object>(
                    false,
                    "La materia no existe."
                ));
            }

            return Ok(new ApiResponse<object>(
                true,
                "Materia eliminada correctamente."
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

    // OBTENER MATERIAS DEL PROFESOR AUTENTICADO
    [HttpGet("mis-materias")]
    [Authorize(Roles = "Profesor")]
    [ProducesResponseType(
        typeof(ApiResponse<List<MateriaResponse>>),
        StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> ObtenerMisMaterias()
    {
        var usuarioIdClaim =
            User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst("sub")?.Value;

        if (!int.TryParse(usuarioIdClaim, out int usuarioId))
        {
            return Unauthorized(new ApiResponse<object>(
                false,
                "No se pudo identificar al profesor autenticado."
            ));
        }

        var materias = await _materiaService.ObtenerMisMateriasAsync(
            usuarioId
        );

        return Ok(new ApiResponse<List<MateriaResponse>>(
            true,
            "Tus materias fueron consultadas correctamente.",
            materias
        ));
    }
}
