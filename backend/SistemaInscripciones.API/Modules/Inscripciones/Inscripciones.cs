
using SistemaInscripciones.API.Modules.Estudiantes;
using SistemaInscripciones.API.Modules.Materias;

namespace SistemaInscripciones.API.Modules.Inscripciones;

public class Inscripcion
{
    public int InscripcionId { get; set; }

    public int EstudianteId { get; set; }

    public int MateriaId { get; set; }

    public DateTime FechaInscripcion { get; set; }

    public Estudiante Estudiante { get; set; } = null!;

    public Materia Materia { get; set; } = null!;
}
