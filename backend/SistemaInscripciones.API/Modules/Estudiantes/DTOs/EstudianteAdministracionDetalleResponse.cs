namespace SistemaInscripciones.API.Modules.Estudiantes.DTOs;

public class EstudianteAdministracionDetalleResponse
{
    public int EstudianteId { get; set; }
    public int UsuarioId { get; set; }
    public string Documento { get; set; } = string.Empty;
    public string Nombres { get; set; } = string.Empty;
    public string Apellidos { get; set; } = string.Empty;
    public string Correo { get; set; } = string.Empty;
    public string? FotoUrl { get; set; }
    public bool Activo { get; set; }
    public DateTime FechaRegistro { get; set; }
}