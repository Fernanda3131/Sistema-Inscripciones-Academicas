
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SistemaInscripciones.API.Modules.Inscripciones;

namespace SistemaInscripciones.API.Data.Configurations;

public class InscripcionConfiguration : IEntityTypeConfiguration<Inscripcion>
{
    public void Configure(EntityTypeBuilder<Inscripcion> builder)
    {
        builder.ToTable("Inscripciones");

        builder.HasKey(i => i.InscripcionId);

        builder.Property(i => i.FechaInscripcion)
            .IsRequired();

        // Evitar que un estudiante se inscriba dos veces
        // en la misma materia.
        builder.HasIndex(i => new
        {
            i.EstudianteId,
            i.MateriaId
        }).IsUnique();

        // Relación con Estudiante.
        builder.HasOne(i => i.Estudiante)
            .WithMany()
            .HasForeignKey(i => i.EstudianteId)
            .OnDelete(DeleteBehavior.Restrict);

        // Relación con Materia.
        builder.HasOne(i => i.Materia)
            .WithMany()
            .HasForeignKey(i => i.MateriaId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
