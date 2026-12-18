using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace SistemaInscripciones.API.Modules.Estudiantes.DTOs;

public class ActualizarPerfilRequest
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

    public IFormFile? Foto { get; set; }
}