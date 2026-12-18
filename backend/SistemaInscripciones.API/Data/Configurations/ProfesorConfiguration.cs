using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SistemaInscripciones.API.Modules.Profesores;


namespace SistemaInscripciones.API.Data.Configurations;

public class ProfesorConfiguration : IEntityTypeConfiguration<Profesor>
{
    public void Configure(EntityTypeBuilder<Profesor> builder)
    {
        builder.ToTable("Profesores");
        builder.HasKey(p => p.ProfesorId);

        builder.Property(p => p.Documento)
        .IsRequired()
        .HasMaxLength(30);

        builder.HasIndex(p => p.Documento)
        .IsUnique();

        builder.Property(p => p.Nombres)
        .IsRequired()
        .HasMaxLength(100);

        builder.Property(p => p.Apellidos)
        .IsRequired()
        .HasMaxLength(100);

        builder.Property(e => e.FotoUrl)
        .HasMaxLength(500);

        builder.HasOne(p => p.Usuario)
        .WithOne()
        .HasForeignKey<Profesor>(p => p.UsuarioId)
        .OnDelete(DeleteBehavior.Restrict);
    }
}
