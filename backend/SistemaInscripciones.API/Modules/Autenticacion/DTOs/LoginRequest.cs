using System.ComponentModel.DataAnnotations;

namespace SistemaInscripciones.API.Modules.Autenticacion.DTOs;

public class LoginRequest
{
    [Required]
    [EmailAddress]
    [MaxLength(150)]
    public string Correo { get; set; } = string.Empty;

    [Required]
    public string Contrasena { get; set; } = string.Empty;
}