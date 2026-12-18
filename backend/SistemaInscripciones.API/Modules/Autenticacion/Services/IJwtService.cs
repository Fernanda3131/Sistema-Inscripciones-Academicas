
using SistemaInscripciones.API.Modules.Usuarios;

namespace SistemaInscripciones.API.Modules.Autenticacion.Services;

public interface IJwtService
{
    string GenerarToken(Usuario usuario, string rol);
}
