namespace SistemaInscripciones.API.Modules.Autenticacion.Services;

public class RegistroDuplicadoException : Exception
{
    public RegistroDuplicadoException(string message) : base(message)
    {
        
    }
}