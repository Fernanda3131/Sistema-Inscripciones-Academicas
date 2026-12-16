using System.ComponentModel.DataAnnotations;

namespace SistemaInscripciones.API.Modules.Autenticacion.DTOs;

public class LoginRequest
{
    [Required]
    [EmailAddress]
    public string Correo { get; set; } = string.Empty;

    [Required]
    public string Contrasena { get; set; } = string.Empty;
}