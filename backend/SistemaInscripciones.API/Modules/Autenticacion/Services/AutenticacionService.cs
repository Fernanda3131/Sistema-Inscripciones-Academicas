using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SistemaInscripciones.API.Data;
using SistemaInscripciones.API.Modules.Autenticacion.DTOs;
using SistemaInscripciones.API.Modules.Estudiantes;
using SistemaInscripciones.API.Modules.Usuarios;

namespace SistemaInscripciones.API.Modules.Autenticacion.Services;

public class AutenticacionService : IAutenticacionService
{
    private readonly ApplicationDbContext _context;
    private readonly IPasswordHasher<Usuario> _passwordHasher;

    public AutenticacionService(
        ApplicationDbContext context,
        IPasswordHasher<Usuario> passwordHasher)
    {
        _context = context;
        _passwordHasher = passwordHasher;
    }

    public async Task<RegistroEstudianteResponse> RegistrarEstudianteAsync(
        RegistroEstudianteRequest request)
    {
        string correo = request.Correo.Trim().ToLowerInvariant();
        string documento = request.Documento.Trim();

        bool correoExiste = await _context.Usuarios
            .AnyAsync(u => u.Correo == correo);

        if (correoExiste)
            throw new InvalidOperationException(
                "El correo electrónico ya está registrado.");

        bool documentoExiste = await _context.Estudiantes
            .AnyAsync(e => e.Documento == documento);

        if (documentoExiste)
            throw new InvalidOperationException(
                "El documento ya está registrado.");

        var rolEstudiante = await _context.Roles
            .FirstOrDefaultAsync(r => r.Nombre == "Estudiante");

        if (rolEstudiante is null)
            throw new InvalidOperationException(
                "El rol Estudiante no está configurado.");

        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        try
        {
            var usuario = new Usuario
            {
                RolId = rolEstudiante.RolId,
                Correo = correo,
                Activo = true
            };

            usuario.ContrasenaHash =
                _passwordHasher.HashPassword(
                    usuario,
                    request.Contrasena);

            _context.Usuarios.Add(usuario);

            await _context.SaveChangesAsync();

            var estudiante = new Estudiante
            {
                UsuarioId = usuario.UsuarioId,
                Documento = documento,
                // Elimina espacios en blanco 
                Nombres = request.Nombres.Trim(),
                Apellidos = request.Apellidos.Trim()
            };

            _context.Estudiantes.Add(estudiante);

            await _context.SaveChangesAsync();

            await transaction.CommitAsync();

            return new RegistroEstudianteResponse
            {
                UsuarioId = usuario.UsuarioId,
                EstudianteId = estudiante.EstudianteId,
                Correo = usuario.Correo,
                Nombres = estudiante.Nombres,
                Apellidos = estudiante.Apellidos,
                Rol = rolEstudiante.Nombre
            };
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }
}
