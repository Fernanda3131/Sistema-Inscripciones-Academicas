namespace SistemaInscripciones.API.Modules.Profesores.DTOs;

public class ProfesorResponse
{
    public int ProfesorId { get; set;} 
    public int UsuarioId { get; set; }
    public string Documento { get; set; } = string.Empty;
    public string Nombres { get; set; } = string.Empty;
    public string Apellidos { get; set; } = string.Empty;
    public string Correo { get; set; } = string.Empty;
    public string? FotoUrl { get; set; } 
    public string? DescripcionPerfil { get; set; }
    public bool Activo { get; set; }
}