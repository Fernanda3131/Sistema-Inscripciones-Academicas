using System.ComponentModel.DataAnnotations;

namespace SistemaInscripciones.API.Modules.Autenticacion.DTOs;

public class RegistroEstudianteRequest
{
    [Required]
    [EmailAddress]
    [MaxLength(150)]

    public string Correo { get; set; } = string.Empty;

    [Required]
    [MinLength(8)]
    public string Contrasena { get; set; } = string.Empty;

    [Required]
    [MaxLength(30)]
    public string Documento { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Nombres { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Apellidos { get; set; } = string.Empty;

}