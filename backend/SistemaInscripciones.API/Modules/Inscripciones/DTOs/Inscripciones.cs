using System.ComponentModel.DataAnnotations;

namespace SistemaInscripciones.API.Modules.Inscripciones.DTOs;

public class CrearInscripcionRequest
{
    [Required]
    [Range(1, int.MaxValue)]
    public int MateriaId { get; set; }
}