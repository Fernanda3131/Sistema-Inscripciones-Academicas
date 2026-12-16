using Microsoft.AspNetCore.Identity;

namespace SistemaInscripciones.API.Identity;

public class ApplicationUser : IdentityUser
{
    public bool Active { get; set; } = true;
    public DateTime DateRegister { get; set; } = DateTime.UtcNow;
}