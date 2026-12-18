using System.ComponentModel.DataAnnotations;

namespace SistemaInscripciones.API.Modules.Profesores.DTOs;

public class ActualizarProfesorRequest
{
    [Required]
    [StringLength(30)]
    public string Documento { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string Nombres { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string Apellidos { get; set; } = string.Empty;

    [StringLength(1000)]
    public string? DescripcionPerfil { get; set; }
}