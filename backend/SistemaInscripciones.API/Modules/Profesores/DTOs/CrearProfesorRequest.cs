using System.ComponentModel.DataAnnotations;

namespace SistemaInscripciones.API.Modules.Profesores.DTOs;

public class CrearProfesorRequest {
    [Required]
    [StringLength(30)]
    public string Documento { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string Nombres { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string Apellidos { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [StringLength(150)]
    public string Correo { get; set; } = string.Empty;

    [Required]
    [MinLength(8)]
    public string Contrasena { get; set; } = string.Empty;

    [StringLength(1000)]
    public string? DescripcionPerfil { get; set; }
}