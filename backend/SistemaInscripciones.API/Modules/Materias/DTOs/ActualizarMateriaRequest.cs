
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace SistemaInscripciones.API.Modules.Materias.DTOs;

public class ActualizarMateriaRequest
{
    [Required]
    [StringLength(150)]
    public string Nombre { get; set; } = string.Empty;

    [Required]
    [StringLength(1000)]
    public string Descripcion { get; set; } = string.Empty;

    public IFormFile? Foto { get; set; }

    [Required]
    [Range(1, int.MaxValue)]
    public int ProfesorId { get; set; }
}
