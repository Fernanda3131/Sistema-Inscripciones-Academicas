
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SistemaInscripciones.API.Modules.Materias.DTOs;

namespace SistemaInscripciones.API.Modules.Materias.Controllers;

[ApiController]
[Route("api/[controller]")]
[AllowAnonymous] // Temporalmente para desarrollo
public class MateriasController : ControllerBase
{
    private readonly IMateriaService _materiaService;

    public MateriasController(IMateriaService materiaService)
    {
        _materiaService = materiaService;
    }

    // CREAR MATERIA
    [HttpPost]
    public async Task<IActionResult> Crear(
        [FromBody] CrearMateriaRequest request)
    {
        try
        {
            var resultado = await _materiaService.CrearAsync(request);

            return CreatedAtAction(
                nameof(ObtenerPorId),
                new { id = resultado.MateriaId },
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
    }

    // OBTENER TODAS LAS MATERIAS
    [HttpGet]
    public async Task<IActionResult> ObtenerTodas()
    {
        var materias = await _materiaService.ObtenerTodasAsync();

        return Ok(materias);
    }

    // OBTENER MATERIA POR ID
    [HttpGet("{id:int}")]
    public async Task<IActionResult> ObtenerPorId(int id)
    {
        if (id <= 0)
            return BadRequest(new
            {
                mensaje = "El ID de la materia no es válido."
            });

        var materia = await _materiaService.ObtenerPorIdAsync(id);

        if (materia == null)
            return NotFound(new
            {
                mensaje = "La materia no existe."
            });

        return Ok(materia);
    }

    // ACTUALIZAR MATERIA
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Actualizar(
        int id,
        [FromBody] ActualizarMateriaRequest request)
    {
        if (id <= 0)
            return BadRequest(new
            {
                mensaje = "El ID de la materia no es válido."
            });

        try
        {
            var resultado = await _materiaService.ActualizarAsync(
                id,
                request);

            if (resultado == null)
                return NotFound(new
                {
                    mensaje = "La materia no existe."
                });

            return Ok(resultado);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { mensaje = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { mensaje = ex.Message });
        }
    }

    // ELIMINAR MATERIA
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Eliminar(int id)
    {
        if (id <= 0)
            return BadRequest(new
            {
                mensaje = "El ID de la materia no es válido."
            });

        try
        {
            bool eliminado = await _materiaService.EliminarAsync(id);

            if (!eliminado)
                return NotFound(new
                {
                    mensaje = "La materia no existe."
                });

            return Ok(new
            {
                mensaje = "Materia eliminada correctamente."
            });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { mensaje = ex.Message });
        }
    }
}
