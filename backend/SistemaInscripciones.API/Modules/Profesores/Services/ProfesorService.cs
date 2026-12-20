
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using SistemaInscripciones.API.Data;
using SistemaInscripciones.API.Modules.Profesores.DTOs;
using SistemaInscripciones.API.Modules.Usuarios;

namespace SistemaInscripciones.API.Modules.Profesores.Services;

public class ProfesorService : IProfesorService
{
    private const long TamanoMaximoFoto = 5 * 1024 * 1024;

    private readonly ApplicationDbContext _context;
    private readonly IPasswordHasher<Usuario> _passwordHasher;
    private readonly IWebHostEnvironment _environment;

    public ProfesorService(
        ApplicationDbContext context,
        IPasswordHasher<Usuario> passwordHasher,
        IWebHostEnvironment environment)
    {
        _context = context;
        _passwordHasher = passwordHasher;
        _environment = environment;
    }

    public async Task<ProfesorResponse> CrearAsync(
        CrearProfesorRequest request)
    {
        string correo = request.Correo.Trim().ToLowerInvariant();
        string documento = request.Documento.Trim();

        bool correoExiste = await _context.Usuarios
            .AnyAsync(u => u.Correo == correo);

        if (correoExiste)
        {
            throw new InvalidOperationException(
                "Ya existe una cuenta registrada con ese correo.");
        }

        bool documentoExiste = await _context.Profesores
            .AnyAsync(p => p.Documento == documento);

        if (documentoExiste)
        {
            throw new InvalidOperationException(
                "Ya existe un profesor con ese documento.");
        }

        var rolProfesor = await _context.Roles
            .FirstOrDefaultAsync(r => r.Nombre == "Profesor");

        if (rolProfesor is null)
        {
            throw new InvalidOperationException(
                "No existe el rol Profesor en la base de datos.");
        }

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
                DescripcionPerfil = request.DescripcionPerfil?.Trim()
            };

            _context.Profesores.Add(profesor);
            await _context.SaveChangesAsync();

            await transaction.CommitAsync();

            return MapearRespuesta(profesor, usuario);
        }
        catch (DbUpdateException ex)
        {
            await transaction.RollbackAsync();

            if (EsConflictoDeUnicidad(ex))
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
        return await _context.Profesores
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
    }

    // Actualización administrativa. No recibe fotografías.
    public async Task<ProfesorResponse?> ActualizarAsync(
        int profesorId,
        ActualizarPerfilProfesorRequest request)
    {
        var profesor = await _context.Profesores
            .Include(p => p.Usuario)
            .FirstOrDefaultAsync(p => p.ProfesorId == profesorId);

        if (profesor is null)
        {
            return null;
        }

        string documento = request.Documento.Trim();
        string correo = request.Correo.Trim().ToLowerInvariant();

        await ValidarDatosUnicosAsync(
            profesorId,
            profesor.UsuarioId,
            documento,
            correo);

        profesor.Documento = documento;
        profesor.Nombres = request.Nombres.Trim();
        profesor.Apellidos = request.Apellidos.Trim();
        profesor.Usuario.Correo = correo;
        profesor.DescripcionPerfil = request.DescripcionPerfil?.Trim();

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (EsConflictoDeUnicidad(ex))
        {
            throw new InvalidOperationException(
                "El correo o documento ya se encuentra registrado.",
                ex);
        }

        return MapearRespuesta(profesor, profesor.Usuario);
    }

    public async Task<bool> CambiarEstadoAsync(
        int profesorId,
        bool activo)
    {
        var profesor = await _context.Profesores
            .Include(p => p.Usuario)
            .FirstOrDefaultAsync(p => p.ProfesorId == profesorId);

        if (profesor is null)
        {
            return false;
        }

        profesor.Usuario.Activo = activo;

        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<ProfesorResponse?> ObtenerMiPerfilAsync(
        int usuarioId)
    {
        var profesor = await _context.Profesores
            .AsNoTracking()
            .Include(p => p.Usuario)
            .FirstOrDefaultAsync(p => p.UsuarioId == usuarioId);

        if (profesor is null)
        {
            return null;
        }

        return MapearRespuesta(profesor, profesor.Usuario);
    }

    // Actualización exclusiva del perfil del profesor autenticado.
    public async Task<ProfesorResponse?> ActualizarMiPerfilAsync(
        int usuarioId,
        ActualizarPerfilProfesorRequest request)
    {
        var profesor = await _context.Profesores
            .Include(p => p.Usuario)
            .FirstOrDefaultAsync(p => p.UsuarioId == usuarioId);

        if (profesor is null)
        {
            return null;
        }

        string documento = request.Documento.Trim();
        string correo = request.Correo.Trim().ToLowerInvariant();

        await ValidarDatosUnicosAsync(
            profesor.ProfesorId,
            profesor.UsuarioId,
            documento,
            correo);

        string? fotoAnterior = profesor.FotoUrl;
        string? nuevaFotoUrl = null;
        string? nuevaFotoRuta = null;

        try
        {
            if (request.Foto is not null)
            {
                (nuevaFotoUrl, nuevaFotoRuta) =
                    await GuardarFotoAsync(request.Foto);
            }

            profesor.Documento = documento;
            profesor.Nombres = request.Nombres.Trim();
            profesor.Apellidos = request.Apellidos.Trim();
            profesor.Usuario.Correo = correo;
            profesor.DescripcionPerfil =
                request.DescripcionPerfil?.Trim();

            if (nuevaFotoUrl is not null)
            {
                profesor.FotoUrl = nuevaFotoUrl;
            }

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException ex) when (EsConflictoDeUnicidad(ex))
            {
                throw new InvalidOperationException(
                    "El correo o documento ya se encuentra registrado.",
                    ex);
            }

            if (nuevaFotoUrl is not null)
            {
                EliminarFotoAnterior(fotoAnterior);
            }

            return MapearRespuesta(profesor, profesor.Usuario);
        }
        catch
        {
            EliminarArchivoSiExiste(nuevaFotoRuta);
            throw;
        }
    }

    private async Task ValidarDatosUnicosAsync(
        int profesorId,
        int usuarioId,
        string documento,
        string correo)
    {
        bool documentoExiste = await _context.Profesores
            .AnyAsync(p =>
                p.Documento == documento &&
                p.ProfesorId != profesorId);

        if (documentoExiste)
        {
            throw new InvalidOperationException(
                "Ese documento ya está registrado por otro profesor.");
        }

        bool correoExiste = await _context.Usuarios
            .AnyAsync(u =>
                u.Correo == correo &&
                u.UsuarioId != usuarioId);

        if (correoExiste)
        {
            throw new InvalidOperationException(
                "Ese correo ya está registrado por otro usuario.");
        }
    }

    private async Task<(string Url, string Ruta)> GuardarFotoAsync(
        IFormFile foto)
    {
        if (foto.Length == 0 || foto.Length > TamanoMaximoFoto)
        {
            throw new ArgumentException(
                "La fotografía debe tener un tamaño mayor que cero y máximo de 5 MB.");
        }

        string extension = Path.GetExtension(foto.FileName)
            .ToLowerInvariant();

        if (extension != ".jpg" &&
            extension != ".jpeg" &&
            extension != ".png")
        {
            throw new ArgumentException(
                "Solo se permiten fotografías JPG, JPEG o PNG.");
        }

        await ValidarContenidoFotoAsync(foto, extension);

        string carpetaFotos = ObtenerCarpetaFotos();

        Directory.CreateDirectory(carpetaFotos);

        string nombreArchivo = $"{Guid.NewGuid():N}{extension}";
        string rutaArchivo = Path.Combine(carpetaFotos, nombreArchivo);
        string fotoUrl = $"/uploads/profesores/{nombreArchivo}";

        try
        {
            await using var archivo = new FileStream(
                rutaArchivo,
                FileMode.CreateNew,
                FileAccess.Write);

            await foto.CopyToAsync(archivo);

            return (fotoUrl, rutaArchivo);
        }
        catch
        {
            EliminarArchivoSiExiste(rutaArchivo);
            throw;
        }
    }

    private static async Task ValidarContenidoFotoAsync(
        IFormFile foto,
        string extension)
    {
        byte[] firma = new byte[8];

        await using var stream = foto.OpenReadStream();

        int bytesLeidos = await stream.ReadAsync(
            firma.AsMemory(0, firma.Length));

        bool esJpeg = bytesLeidos >= 3 &&
            firma[0] == 0xFF &&
            firma[1] == 0xD8 &&
            firma[2] == 0xFF;

        bool esPng = bytesLeidos == 8 &&
            firma[0] == 0x89 &&
            firma[1] == 0x50 &&
            firma[2] == 0x4E &&
            firma[3] == 0x47 &&
            firma[4] == 0x0D &&
            firma[5] == 0x0A &&
            firma[6] == 0x1A &&
            firma[7] == 0x0A;

        bool extensionValida =
            (esJpeg && (extension == ".jpg" || extension == ".jpeg")) ||
            (esPng && extension == ".png");

        if (!extensionValida)
        {
            throw new ArgumentException(
                "El contenido del archivo no corresponde a una imagen JPG, JPEG o PNG.");
        }
    }

    private string ObtenerCarpetaFotos()
    {
        string carpetaRaiz = _environment.WebRootPath
            ?? Path.Combine(_environment.ContentRootPath, "wwwroot");

        return Path.Combine(
            carpetaRaiz,
            "uploads",
            "profesores");
    }

    private void EliminarFotoAnterior(string? fotoUrl)
    {
        if (string.IsNullOrWhiteSpace(fotoUrl))
        {
            return;
        }

        string nombreArchivo = Path.GetFileName(fotoUrl);

        if (string.IsNullOrWhiteSpace(nombreArchivo))
        {
            return;
        }

        string rutaAnterior = Path.Combine(
            ObtenerCarpetaFotos(),
            nombreArchivo);

        EliminarArchivoSiExiste(rutaAnterior);
    }

    private static void EliminarArchivoSiExiste(string? rutaArchivo)
    {
        if (!string.IsNullOrWhiteSpace(rutaArchivo) &&
            File.Exists(rutaArchivo))
        {
            File.Delete(rutaArchivo);
        }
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

    private static bool EsConflictoDeUnicidad(
        DbUpdateException exception)
    {
        return exception.InnerException is SqlException sqlException &&
            (sqlException.Number == 2601 ||
             sqlException.Number == 2627);
    }
}
