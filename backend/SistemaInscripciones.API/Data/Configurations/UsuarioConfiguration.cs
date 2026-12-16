using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SistemaInscripciones.API.Modules.Usuarios;

namespace SistemaInscripciones.API.Data.Configurations;

public class UsuarioConfiguration : IEntityTypeConfiguration<Usuario>
{
    public void Configure(EntityTypeBuilder<Usuario> builder)
    {
        builder.ToTable("Usuarios");
        builder.HasKey(u => u.UsuarioId);

        builder.Property(u => u.Correo)
        .IsRequired()
        .HasMaxLength(150);

        builder.HasIndex(u => u.Correo)
        .IsUnique();

        builder.Property(u => u.FechaRegistro)
        .HasDefaultValueSql("SYSDATETIME()");

        builder.HasOne(u => u.Rol)
        .WithMany(r => r.Usuarios)
        .HasForeignKey(u => u.RolId)
        .OnDelete(DeleteBehavior.Restrict);
    }
}