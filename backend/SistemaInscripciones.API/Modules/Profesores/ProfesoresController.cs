
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SistemaInscripciones.API.Common.DTOs;
using SistemaInscripciones.API.Modules.Profesores.DTOs;
using SistemaInscripciones.API.Modules.Profesores.Services;
using SistemaInscripciones.API.Modules.Usuarios.DTOs;

namespace SistemaInscripciones.API.Modules.Profesores.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProfesoresController : ControllerBase
{
    private readonly IProfesorService _profesorService;

    public ProfesoresController(IProfesorService profesorService)
    {
        _profesorService = profesorService;
    }

    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<ProfesorResponse>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Crear(
        [FromBody] CrearProfesorRequest request)
    {
        try
        {
            var resultado = await _profesorService.CrearAsync(request);

            var respuesta = new ApiResponse<ProfesorResponse>(
                true,
                "Profesor creado correctamente.",
                resultado
            );

            return CreatedAtAction(
                nameof(ObtenerPorId),
                new { id = resultado.ProfesorId },
                respuesta
            );
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new ApiResponse<object>(
                false,
                ex.Message
            ));
        }
    }

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<List<ProfesorResponse>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ObtenerTodos()
    {
        var resultado = await _profesorService.ObtenerTodosAsync();

        return Ok(new ApiResponse<List<ProfesorResponse>>(
            true,
            "Profesores consultados correctamente.",
            resultado
        ));
    }

    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<ProfesorResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ObtenerPorId(int id)
    {
        if (id <= 0)
        {
            return BadRequest(new ApiResponse<object>(
                false,
                "El ID del profesor no es válido."
            ));
        }

        var resultado = await _profesorService.ObtenerPorIdAsync(id);

        if (resultado is null)
        {
            return NotFound(new ApiResponse<object>(
                false,
                "No se encontró el profesor solicitado."
            ));
        }

        return Ok(new ApiResponse<ProfesorResponse>(
            true,
            "Profesor consultado correctamente.",
            resultado
        ));
    }

    [Authorize(Roles = "Profesor")]
    [HttpGet("mi-perfil")]
    [ProducesResponseType(typeof(ApiResponse<ProfesorResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ObtenerMiPerfil()
    {
        var usuarioId = ObtenerUsuarioId();

        if (usuarioId is null)
        {
            return Unauthorized(new ApiResponse<object>(
                false,
                "No fue posible identificar al usuario autenticado."
            ));
        }

        var resultado = await _profesorService.ObtenerMiPerfilAsync(
            usuarioId.Value);

        if (resultado is null)
        {
            return NotFound(new ApiResponse<object>(
                false,
                "No se encontró el perfil del profesor."
            ));
        }

        return Ok(new ApiResponse<ProfesorResponse>(
            true,
            "Perfil consultado correctamente.",
            resultado
        ));
    }

    [Authorize(Roles = "Profesor")]
    [HttpPut("mi-perfil")]
    [Consumes("multipart/form-data")]
    [ProducesResponseType(typeof(ApiResponse<ProfesorResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> ActualizarMiPerfil(
        [FromForm] ActualizarPerfilProfesorRequest request)
    {
        var usuarioId = ObtenerUsuarioId();

        if (usuarioId is null)
        {
            return Unauthorized(new ApiResponse<object>(
                false,
                "No fue posible identificar al usuario autenticado."
            ));
        }

        try
        {
            var resultado = await _profesorService.ActualizarMiPerfilAsync(
                usuarioId.Value,
                request);

            if (resultado is null)
            {
                return NotFound(new ApiResponse<object>(
                    false,
                    "No se encontró el perfil del profesor."
                ));
            }

            return Ok(new ApiResponse<ProfesorResponse>(
                true,
                "Perfil actualizado correctamente.",
                resultado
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

    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<ProfesorResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Actualizar(
        int id,
        [FromBody] ActualizarPerfilProfesorRequest request)
    {
        if (id <= 0)
        {
            return BadRequest(new ApiResponse<object>(
                false,
                "El ID del profesor no es válido."
            ));
        }

        try
        {
            var resultado = await _profesorService.ActualizarAsync(
                id,
                request);

            if (resultado is null)
            {
                return NotFound(new ApiResponse<object>(
                    false,
                    "No se encontró el profesor solicitado."
                ));
            }

            return Ok(new ApiResponse<ProfesorResponse>(
                true,
                "Profesor actualizado correctamente.",
                resultado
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

    [HttpPatch("{id:int}/estado")]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> CambiarEstado(
        int id,
        [FromBody] CambiarEstadoUsuarioRequest request)
    {
        if (id <= 0)
        {
            return BadRequest(new ApiResponse<object>(
                false,
                "El ID del profesor no es válido."
            ));
        }

        bool actualizado = await _profesorService.CambiarEstadoAsync(
            id,
            request.Activo);

        if (!actualizado)
        {
            return NotFound(new ApiResponse<object>(
                false,
                "No se encontró el profesor solicitado."
            ));
        }

        return Ok(new ApiResponse<object>(
            true,
            "Estado del profesor actualizado correctamente."
        ));
    }

    private int? ObtenerUsuarioId()
    {
        var identificador = User.FindFirstValue(
            ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue("sub");

        return int.TryParse(identificador, out int usuarioId)
            && usuarioId > 0
                ? usuarioId
                : null;
    }
}
