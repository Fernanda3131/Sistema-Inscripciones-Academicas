using SistemaInscripciones.API.Modules.Autenticacion.DTOs;

namespace SistemaInscripciones.API.Modules.Autenticacion.Services;

public interface IAutenticacionService
{
    Task<RegistroEstudianteResponse> RegistrarEstudianteAsync(
        RegistroEstudianteRequest request
    );

   Task<LoginResponse> IniciarSesionAsync(
        LoginRequest request
    );
}