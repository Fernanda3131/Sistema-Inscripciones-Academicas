namespace SistemaInscripciones.API.Modules.Autenticacion.DTOs;

public class LoginResponse
{
    public int UsuarioId { get; set; }
    public string Correo { get; set; }  = string.Empty;
    public string Rol { get; set; } = string.Empty;
    public string Token { get; set; } = string.Empty;
}