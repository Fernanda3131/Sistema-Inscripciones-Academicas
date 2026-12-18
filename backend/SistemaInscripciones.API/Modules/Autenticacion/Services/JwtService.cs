
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using SistemaInscripciones.API.Modules.Usuarios;

namespace SistemaInscripciones.API.Modules.Autenticacion.Services;

public class JwtService : IJwtService
{
    private readonly IConfiguration _configuration;

    public JwtService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public string GenerarToken(Usuario usuario, string rol)
    {
        var key = _configuration["Jwt:Key"]
            ?? throw new InvalidOperationException(
                "No se encontró la clave JWT.");

        var issuer = _configuration["Jwt:Issuer"]
            ?? throw new InvalidOperationException(
                "No se encontró el emisor JWT.");

        var audience = _configuration["Jwt:Audience"]
            ?? throw new InvalidOperationException(
                "No se encontró la audiencia JWT.");

        var securityKey = new SymmetricSecurityKey(
            Convert.FromBase64String(key));

        /*Que clave se firma y que algoritmo se aplica 
        SegurityKey para firmar, SegurityAlgorithms con estandar
        HmacSha56* Toma la cabecera y los claims del token y genera un código 
        hash autenticado usando securityKey*/

        var credentials = new SigningCredentials(
            securityKey,
            SecurityAlgorithms.HmacSha256);
        // clave - valor: Identidad y el rol de usuario
        var claims = new[]
        {
            new Claim(
                JwtRegisteredClaimNames.Sub,
                usuario.UsuarioId.ToString()),

            new Claim(
                JwtRegisteredClaimNames.Email,
                usuario.Correo),

            new Claim(
                ClaimTypes.Role,
                rol)
        };

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: DateTime.UtcNow.AddHours(2),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
