using System.ComponentModel.DataAnnotations;

namespace SistemaInscripciones.API.Modules.Usuarios.DTOs;

public class CambiarEstadoUsuarioRequest
{
    public bool Activo { get; set; }
}