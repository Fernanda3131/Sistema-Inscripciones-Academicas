
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SistemaInscripciones.API.Modules.Profesores.DTOs;
using SistemaInscripciones.API.Modules.Profesores.Services;
namespace SistemaInscripciones.API.Modules.Profesores.Controllers;

[ApiController]
[Route("api/[controller]")]
[AllowAnonymous]
public class ProfesoresController : ControllerBase
{
    private readonly IProfesorService _profesorService;

    public ProfesoresController(IProfesorService profesorService)
    {
        _profesorService = profesorService;
    }

    // POST: api/Profesores
    [HttpPost]
    [ProducesResponseType(typeof(ProfesorResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)
    ]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Crear(
        [FromBody] CrearProfesorRequest request)
    {
        try
        {
            var resultado = await _profesorService.CrearAsync(request);

            return CreatedAtAction(
                nameof(ObtenerPorId),
                new { id = resultado.ProfesorId },
                resultado);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { mensaje = ex.Message });
        }
    }

    // GET: api/Profesores
    [HttpGet]
    [ProducesResponseType(typeof(List<ProfesorResponse>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ObtenerTodos()
    {
        var resultado = await _profesorService.ObtenerTodosAsync();

        return Ok(resultado);
    }

    // GET: api/Profesores/5
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(ProfesorResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ObtenerPorId(int id)
    {
        var resultado = await _profesorService.ObtenerPorIdAsync(id);

        if (resultado is null)
        {
            return NotFound(new
            {
                mensaje = "No se encontró el profesor solicitado."
            });
        }

        return Ok(resultado);
    }

    // PUT: api/Profesores/5
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(ProfesorResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Actualizar(
        int id,
        [FromBody] ActualizarProfesorRequest request)
    {
        try
        {
            var resultado = await _profesorService.ActualizarAsync(
                id,
                request);

            if (resultado is null)
            {
                return NotFound(new
                {
                    mensaje = "No se encontró el profesor solicitado."
                });
            }

            return Ok(resultado);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { mensaje = ex.Message });
        }
    }

    // DELETE: api/Profesores/5
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Desactivar(int id)
    {
        bool desactivado = await _profesorService.DesactivarAsync(id);

        if (!desactivado)
        {
            return NotFound(new
            {
                mensaje = "No se encontró el profesor solicitado."
            });
        }

        return NoContent();
    }
}
