
using Microsoft.AspNetCore.Identity;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using SistemaInscripciones.API.Data;
using SistemaInscripciones.API.Modules.Profesores.DTOs;
using SistemaInscripciones.API.Modules.Usuarios;

namespace SistemaInscripciones.API.Modules.Profesores.Services;

public class ProfesorService : IProfesorService
{
    private readonly ApplicationDbContext _context;
    private readonly IPasswordHasher<Usuario> _passwordHasher;

    public ProfesorService(
        ApplicationDbContext context,
        IPasswordHasher<Usuario> passwordHasher)
    {
        _context = context;
        _passwordHasher = passwordHasher;
    }

    public async Task<ProfesorResponse> CrearAsync(
        CrearProfesorRequest request)
    {
        string correo = request.Correo.Trim().ToLowerInvariant();
        string documento = request.Documento.Trim();

        bool correoExiste = await _context.Usuarios
            .AnyAsync(u => u.Correo == correo);

        if (correoExiste)
            throw new InvalidOperationException(
                "Ya existe una cuenta registrada con ese correo.");

        bool documentoExiste = await _context.Profesores
            .AnyAsync(p => p.Documento == documento);

        if (documentoExiste)
            throw new InvalidOperationException(
                "Ya existe un profesor con ese documento.");

        // Buscar el rol Profesor.
        var rolProfesor = await _context.Roles
            .FirstOrDefaultAsync(r => r.Nombre == "Profesor");

        if (rolProfesor is null)
            throw new InvalidOperationException(
                "No existe el rol Profesor en la base de datos.");

        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        try
        {
            var usuario = new Usuario
            {
                RolId = rolProfesor.RolId,
                Correo = correo,
                Activo = true,
                FechaRegistro = DateTime.UtcNow
            };

            usuario.ContrasenaHash = _passwordHasher.HashPassword(
                usuario,
                request.Contrasena);

            _context.Usuarios.Add(usuario);

            await _context.SaveChangesAsync();

            var profesor = new Profesor
            {
                UsuarioId = usuario.UsuarioId,
                Documento = documento,
                Nombres = request.Nombres.Trim(),
                Apellidos = request.Apellidos.Trim(),
                DescripcionPerfil =
                    request.DescripcionPerfil?.Trim()
            };

            _context.Profesores.Add(profesor);

            await _context.SaveChangesAsync();

            await transaction.CommitAsync();

            return MapearRespuesta(profesor, usuario);
        }
        catch (DbUpdateException ex)
        {
            await transaction.RollbackAsync();

            if (ex.InnerException is SqlException sqlException &&
                (sqlException.Number == 2601 ||
                 sqlException.Number == 2627))
            {
                throw new InvalidOperationException(
                    "El correo o documento ya se encuentra registrado.",
                    ex);
            }

            throw;
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }

    public async Task<List<ProfesorResponse>> ObtenerTodosAsync()
    {
        return await _context.Profesores
            .AsNoTracking()
            .OrderBy(p => p.Apellidos)
            .Select(p => new ProfesorResponse
            {
                ProfesorId = p.ProfesorId,
                UsuarioId = p.UsuarioId,
                Documento = p.Documento,
                Nombres = p.Nombres,
                Apellidos = p.Apellidos,
                Correo = p.Usuario.Correo,
                FotoUrl = p.FotoUrl,
                DescripcionPerfil = p.DescripcionPerfil,
                Activo = p.Usuario.Activo
            })
            .ToListAsync();
    }

    public async Task<ProfesorResponse?> ObtenerPorIdAsync(
        int profesorId)
    {
        var profesor = await _context.Profesores
            .AsNoTracking()
            .Where(p => p.ProfesorId == profesorId)
            .Select(p => new ProfesorResponse
            {
                ProfesorId = p.ProfesorId,
                UsuarioId = p.UsuarioId,
                Documento = p.Documento,
                Nombres = p.Nombres,
                Apellidos = p.Apellidos,
                Correo = p.Usuario.Correo,
                FotoUrl = p.FotoUrl,
                DescripcionPerfil = p.DescripcionPerfil,
                Activo = p.Usuario.Activo
            })
            .FirstOrDefaultAsync();

        return profesor;
    }

    public async Task<ProfesorResponse?> ActualizarAsync(
        int profesorId,
        ActualizarProfesorRequest request)
    {
        var profesor = await _context.Profesores
            .Include(p => p.Usuario)
            .FirstOrDefaultAsync(p => p.ProfesorId == profesorId);

        if (profesor is null)
            return null;

        string documento = request.Documento.Trim();

        bool documentoExiste = await _context.Profesores
            .AnyAsync(p =>
                p.Documento == documento &&
                p.ProfesorId != profesorId);

        if (documentoExiste)
            throw new InvalidOperationException(
                "Ese documento ya está registrado por otro profesor.");

        profesor.Documento = documento;
        profesor.Nombres = request.Nombres.Trim();
        profesor.Apellidos = request.Apellidos.Trim();
        profesor.DescripcionPerfil =
            request.DescripcionPerfil?.Trim();

        await _context.SaveChangesAsync();

        return MapearRespuesta(profesor, profesor.Usuario);
    }

    public async Task<bool> DesactivarAsync(int profesorId)
    {
        var profesor = await _context.Profesores
            .Include(p => p.Usuario)
            .FirstOrDefaultAsync(p => p.ProfesorId == profesorId);

        if (profesor is null)
            return false;

        profesor.Usuario.Activo = false;

        await _context.SaveChangesAsync();

        return true;
    }

    private static ProfesorResponse MapearRespuesta(
        Profesor profesor,
        Usuario usuario)
    {
        return new ProfesorResponse
        {
            ProfesorId = profesor.ProfesorId,
            UsuarioId = usuario.UsuarioId,
            Documento = profesor.Documento,
            Nombres = profesor.Nombres,
            Apellidos = profesor.Apellidos,
            Correo = usuario.Correo,
            FotoUrl = profesor.FotoUrl,
            DescripcionPerfil = profesor.DescripcionPerfil,
            Activo = usuario.Activo
        };
    }
}
