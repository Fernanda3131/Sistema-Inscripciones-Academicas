using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SistemaInscripciones.API.Modules.Estudiantes.DTOs;
using SistemaInscripciones.API.Modules.Estudiantes.Services;
using SistemaInscripciones.API.Modules.Usuarios.DTOs;

namespace SistemaInscripciones.API.Modules.Estudiantes;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "SoloAdministradores")]
public class AdministracionEstudiantesController : ControllerBase
{
    private readonly IAdministracionEstudiantesService _service;

    public AdministracionEstudiantesController(
        IAdministracionEstudiantesService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> ObtenerEstudiantes(
        [FromQuery] int pagina = 1,
        [FromQuery] int tamanoPagina = 10,
        [FromQuery] string? busqueda = null)
    {
        if (pagina < 1 || tamanoPagina < 1 || tamanoPagina > 50)
        {
            return BadRequest(new
            {
                mensaje = "La página debe ser mayor que cero y el tamaño debe estar entre 1 y 50."
            });
        }

        var resultado = await _service.ObtenerEstudiantesAsync(
            pagina,
            tamanoPagina,
            busqueda);

        return Ok(resultado);
    }

    [HttpGet("{estudianteId:int}")]
    public async Task<IActionResult> ObtenerDetalle(int estudianteId)
    {
        if (estudianteId <= 0)
        {
            return BadRequest(new
            {
                mensaje = "El identificador no es válido."
            });
        }

        var estudiante = await _service.ObtenerDetalleAsync(estudianteId);

        if (estudiante is null)
        {
            return NotFound(new
            {
                mensaje = "No se encontró el estudiante."
            });
        }

        return Ok(estudiante);
    }

    [HttpPatch("{estudianteId:int}/estado")]
    public async Task<IActionResult> CambiarEstado(
        int estudianteId,
        [FromBody] CambiarEstadoUsuarioRequest request)
    {
        if (estudianteId <= 0)
        {
            return BadRequest(new
            {
                mensaje = "El identificador no es válido."
            });
        }

        var actualizado = await _service.CambiarEstadoAsync(
            estudianteId,
            request.Activo);

        if (!actualizado)
        {
            return NotFound(new
            {
                mensaje = "No se encontró el estudiante."
            });
        }

        return Ok(new
        {
            mensaje = request.Activo
                ? "Estudiante activado correctamente."
                : "Estudiante desactivado correctamente.",
            activo = request.Activo
        });
    }
    [HttpPut("{estudianteId:int}")]
    public async Task<IActionResult> Actualizar(
    int estudianteId,
    [FromBody] ActualizarEstudianteAdministracionRequest request)
    {
        try
        {
            bool actualizado = await _service.ActualizarAsync(
                estudianteId,
                request);

            if (!actualizado)
            {
                return NotFound(new
                {
                    mensaje = "No se encontró el estudiante."
                });
            }

            return Ok(new
            {
                mensaje = "La información del estudiante se actualizó correctamente."
            });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new
            {
                mensaje = ex.Message
            });
        }
    }
}