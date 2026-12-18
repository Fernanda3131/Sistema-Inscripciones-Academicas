
using Microsoft.AspNetCore.Mvc;
using SistemaInscripciones.API.Modules.Autenticacion.DTOs;
using SistemaInscripciones.API.Modules.Autenticacion.Services;

namespace SistemaInscripciones.API.Modules.Autenticacion;

[ApiController]
[Route("api/[controller]")]
public class AutenticacionController : ControllerBase
{
    private readonly IAutenticacionService _autenticacionService;

    public AutenticacionController(
        IAutenticacionService autenticacionService)
    {
        _autenticacionService = autenticacionService;
    }

    [HttpPost("registro-estudiante")]
    public async Task<IActionResult> RegistrarEstudiante(
        [FromBody] RegistroEstudianteRequest request)
    {
        try
        {
            var resultado = await _autenticacionService
                .RegistrarEstudianteAsync(request);

            return StatusCode(201, new
            {
                mensaje = "Estudiante registrado correctamente.",
                datos = resultado
            });
        }
        catch (RegistroDuplicadoException ex)
        {
            return Conflict(new { mensaje = ex.Message });
        }
    }

    [HttpPost("login")]
    public async Task<IActionResult> IniciarSesion(
        [FromBody] LoginRequest request)
    {
        try
        {
            var resultado = await _autenticacionService
                .IniciarSesionAsync(request);

            return Ok(new
            {
                mensaje = "Inicio de sesión exitoso.",
                datos = resultado
            });
        }
        catch (UnauthorizedAccessException)
        {
            return Unauthorized(new
            {
                mensaje = "Correo o contraseña incorrectos."
            });
        }
    }
}
