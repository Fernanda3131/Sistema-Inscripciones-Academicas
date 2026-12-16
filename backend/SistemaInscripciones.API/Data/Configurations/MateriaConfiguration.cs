
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SistemaInscripciones.API.Modules.Materias;

namespace SistemaInscripciones.API.Data.Configurations;

public class MateriaConfiguration : IEntityTypeConfiguration<Materia>
{
    public void Configure(EntityTypeBuilder<Materia> builder)
    {
        builder.ToTable("Materias", table =>
        {
            table.HasCheckConstraint(
                "CK_Materias_Creditos",
                "[Creditos] = 3");
        });

        builder.HasKey(m => m.MateriaId);

        builder.Property(m => m.Nombre)
            .IsRequired()
            .HasMaxLength(150);

        builder.HasIndex(m => m.Nombre)
            .IsUnique();

        builder.Property(m => m.Descripcion)
            .IsRequired()
            .HasMaxLength(1000);

        builder.Property(m => m.FotoUrl)
            .HasMaxLength(500);

        builder.Property(m => m.Creditos)
            .IsRequired()
            .HasDefaultValue(3);

        builder.HasOne(m => m.Profesor)
            .WithMany()
            .HasForeignKey(m => m.ProfesorId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
