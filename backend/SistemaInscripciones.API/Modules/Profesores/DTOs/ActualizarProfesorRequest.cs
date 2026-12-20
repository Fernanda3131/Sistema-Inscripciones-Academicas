using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace SistemaInscripciones.API.Modules.Profesores.DTOs;

public class ActualizarPerfilProfesorRequest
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

    [Required]
    [EmailAddress]
    [StringLength(150)]
    public string Correo { get; set; } = string.Empty;

    [StringLength(1000)]
    public string? DescripcionPerfil { get; set; }

    public IFormFile? Foto { get; set; }
}