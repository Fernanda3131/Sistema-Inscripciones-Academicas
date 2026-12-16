
using Microsoft.EntityFrameworkCore;
using SistemaInscripciones.API.Modules.Usuarios;
using SistemaInscripciones.API.Modules.Estudiantes;
using SistemaInscripciones.API.Modules.Profesores;
using SistemaInscripciones.API.Modules.Materias;
using SistemaInscripciones.API.Modules.Inscripciones;

namespace SistemaInscripciones.API.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(
        DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Usuario> Usuarios => Set<Usuario>();
    public DbSet<Rol> Roles => Set<Rol>();
    public DbSet<Estudiante> Estudiantes => Set<Estudiante>();
    public DbSet<Profesor> Profesores => Set<Profesor>();
    public DbSet<Materia> Materias => Set<Materia>();
    public DbSet<Inscripcion> Inscripciones => Set<Inscripcion>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(
            typeof(ApplicationDbContext).Assembly);
    }
}
