
namespace SistemaInscripciones.API.Modules.Autenticacion.DTOs;

public class RegistroEstudianteResponse
{
    public int UsuarioId { get; set; }

    public int EstudianteId { get; set; }

    public string Correo { get; set; } = string.Empty;

    public string Nombres { get; set; } = string.Empty;

    public string Apellidos { get; set; } = string.Empty;

    public string Rol { get; set; } = string.Empty;
}
