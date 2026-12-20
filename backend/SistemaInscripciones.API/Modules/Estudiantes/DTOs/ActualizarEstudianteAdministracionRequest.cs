
using System.ComponentModel.DataAnnotations;

namespace SistemaInscripciones.API.Modules.Estudiantes.DTOs;

public class ActualizarEstudianteAdministracionRequest
{
    [Required]
    [MaxLength(30)]
    public string Documento { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Nombres { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Apellidos { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [MaxLength(150)]
    public string Correo { get; set; } = string.Empty;
}
