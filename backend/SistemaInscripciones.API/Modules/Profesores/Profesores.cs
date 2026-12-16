
using SistemaInscripciones.API.Modules.Usuarios;

namespace SistemaInscripciones.API.Modules.Profesores;

public class Profesor
{
    public int ProfesorId { get; set; }

    public int UsuarioId { get; set; }

    public string Documento { get; set; } = string.Empty;

    public string Nombres { get; set; } = string.Empty;

    public string Apellidos { get; set; } = string.Empty;

    public string? FotoUrl { get; set; }

    public string? DescripcionPerfil { get; set; }

    public Usuario Usuario { get; set; } = null!;
}
