namespace SistemaInscripciones.API.Modules.Usuarios;

public class Usuario
{
    public int UsuarioId { get; set; }
    public int RolId { get; set; }
    public string Correo { get; set; } = string.Empty;
    public String ContrasenaHash { get; set; } = string.Empty;
    public bool Activo { get; set; } = true;
    public DateTime FechaRegistro { get; set;}
    public Rol Rol { get; set; } = null!;
}