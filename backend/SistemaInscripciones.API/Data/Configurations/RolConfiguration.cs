using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SistemaInscripciones.API.Modules.Usuarios;

namespace SistemaInscripciones.API.Data.Configurations;

public class RolConfiguration : IEntityTypeConfiguration<Rol>
{
    public void Configure(EntityTypeBuilder<Rol> builder)
    {
        builder.ToTable("Roles");

        builder.HasKey(r => r.RolId);

        builder.Property(r => r.Nombre)
        .IsRequired()
        .HasMaxLength(50);

        builder.HasIndex(r => r.Nombre)
        .IsUnique();
    }
}