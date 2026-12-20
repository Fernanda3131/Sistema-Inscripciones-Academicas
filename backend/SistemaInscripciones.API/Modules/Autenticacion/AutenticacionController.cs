
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SistemaInscripciones.API.Common.DTOs;
using SistemaInscripciones.API.Modules.Autenticacion.DTOs;
using SistemaInscripciones.API.Modules.Autenticacion.Services;

namespace SistemaInscripciones.API.Modules.Autenticacion;

[ApiController]
[Route("api/[controller]")]
[AllowAnonymous]
public class AutenticacionController : ControllerBase
{
    private readonly IAutenticacionService _autenticacionService;

    public AutenticacionController(
        IAutenticacionService autenticacionService)
    {
        _autenticacionService = autenticacionService;
    }

    [HttpPost("registro-estudiante")]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> RegistrarEstudiante(
        [FromBody] RegistroEstudianteRequest request)
    {
        try
        {
            var resultado = await _autenticacionService
                .RegistrarEstudianteAsync(request);

            return StatusCode(
                StatusCodes.Status201Created,
                new ApiResponse<object>(
                    true,
                    "Estudiante registrado correctamente.",
                    resultado
                )
            );
        }
        catch (RegistroDuplicadoException ex)
        {
            return Conflict(new ApiResponse<object>(
                false,
                ex.Message
            ));
        }
    }

    [HttpPost("login")]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> IniciarSesion(
        [FromBody] LoginRequest request)
    {
        try
        {
            var resultado = await _autenticacionService
                .IniciarSesionAsync(request);

            return Ok(new ApiResponse<object>(
                true,
                "Inicio de sesión exitoso.",
                resultado
            ));
        }
        catch (UnauthorizedAccessException)
        {
            return Unauthorized(new ApiResponse<object>(
                false,
                "Correo o contraseña incorrectos."
            ));
        }
    }
}
