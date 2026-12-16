
using SistemaInscripciones.API.Modules.Usuarios;

namespace SistemaInscripciones.API.Modules.Estudiantes;

public class Estudiante
{
    public int EstudianteId { get; set; }

    public int UsuarioId { get; set; }

    public string Documento { get; set; } = string.Empty;

    public string Nombres { get; set; } = string.Empty;

    public string Apellidos { get; set; } = string.Empty;

    public string? FotoUrl { get; set; }

    public Usuario Usuario { get; set; } = null!;
}
