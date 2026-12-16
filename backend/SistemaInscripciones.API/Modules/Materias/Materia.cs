
using SistemaInscripciones.API.Modules.Profesores;

namespace SistemaInscripciones.API.Modules.Materias;

public class Materia
{
    public int MateriaId { get; set; }

    public string Nombre { get; set; } = string.Empty;

    public string Descripcion { get; set; } = string.Empty;

    public string? FotoUrl { get; set; }

    public int Creditos { get; set; } = 3;

    public int ProfesorId { get; set; }

    public Profesor Profesor { get; set; } = null!;
}
