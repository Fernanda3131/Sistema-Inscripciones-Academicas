using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SistemaInscripciones.API.Modules.Estudiantes;


namespace SistemaInscripciones.API.Data.Configurations;

public class EstudianteConfiguration : IEntityTypeConfiguration<Estudiante>
{
    public void Configure(EntityTypeBuilder<Estudiante> builder)
    {
        builder.ToTable("Estudiantes");
        builder.HasKey(e => e.EstudianteId);

        builder.Property(e => e.Documento)
        .IsRequired()
        .HasMaxLength(30);

        builder.HasIndex(e => e.Documento)
        .IsUnique();

        builder.Property(e => e.Nombres)
        .IsRequired()
        .HasMaxLength(100);

        builder.Property(e => e.Apellidos)
        .IsRequired()
        .HasMaxLength(100);

        builder.Property(e => e.Nombres)
        .IsRequired()
        .HasMaxLength(100);

        builder.Property(e => e.FotoUrl)
        .HasMaxLength(500);

        builder.HasOne(e => e.Usuario)
        .WithOne()
        .HasForeignKey<Estudiante>(e => e.UsuarioId)
        .OnDelete(DeleteBehavior.Restrict);
    }
}
