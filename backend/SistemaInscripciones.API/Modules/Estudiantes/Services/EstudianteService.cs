
using Microsoft.EntityFrameworkCore;
using SistemaInscripciones.API.Data;
using SistemaInscripciones.API.Modules.Estudiantes.DTOs;

namespace SistemaInscripciones.API.Modules.Estudiantes.Services;

public class EstudianteService : IEstudianteService
{
    private readonly ApplicationDbContext _context;
    private readonly IWebHostEnvironment _environment;

    private const long TamanoMaximoFoto = 5 * 1024 * 1024;

    public EstudianteService(
        ApplicationDbContext context,
        IWebHostEnvironment environment)
    {
        _context = context;
        _environment = environment;
    }

    // Obtener el perfil del estudiante autenticado.
    public async Task<EstudiantePerfilResponse?> ObtenerPerfilAsync(
        int usuarioId)
    {
        return await _context.Estudiantes
            .Where(e => e.UsuarioId == usuarioId)
            .Select(e => new EstudiantePerfilResponse
            {
                EstudianteId = e.EstudianteId,
                UsuarioId = e.UsuarioId,
                Documento = e.Documento,
                Nombres = e.Nombres,
                Apellidos = e.Apellidos,
                Correo = e.Usuario.Correo,
                FotoUrl = e.FotoUrl
            })
            .FirstOrDefaultAsync();
    }

    // Actualizar los datos personales y la fotografía del estudiante.
    public async Task<EstudiantePerfilResponse?> ActualizarPerfilAsync(
        int usuarioId,
        ActualizarPerfilRequest request)
    {
        var estudiante = await _context.Estudiantes
            .FirstOrDefaultAsync(e => e.UsuarioId == usuarioId);

        if (estudiante is null)
            return null;

        // Conservar la ruta de la fotografía anterior.
        string? fotoAnterior = estudiante.FotoUrl;

        string documento = request.Documento.Trim();

        bool documentoExiste = await _context.Estudiantes
            .AnyAsync(e =>
                e.Documento == documento &&
                e.EstudianteId != estudiante.EstudianteId);

        if (documentoExiste)
        {
            throw new InvalidOperationException(
                "El documento ya está registrado.");
        }

        string? nuevaFotoUrl = null;
        string? nuevaFotoRuta = null;

        // Validar y guardar la fotografía si se recibió un archivo.
        if (request.Foto is not null)
        {
            var foto = request.Foto;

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

            // Comprobar la firma real del archivo.
            byte[] firma = new byte[8];

            await using (var stream = foto.OpenReadStream())
            {
                int bytesLeidos = await stream.ReadAsync(
                    firma.AsMemory(0, 8));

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

                if ((!esJpeg || (extension != ".jpg" && extension != ".jpeg")) &&
                    (!esPng || extension != ".png"))
                {
                    throw new ArgumentException(
                        "El contenido del archivo no corresponde a una imagen JPG, JPEG o PNG.");
                }
            }

            string carpetaFotos = Path.Combine(
                _environment.WebRootPath ??
                Path.Combine(_environment.ContentRootPath, "wwwroot"),
                "uploads",
                "estudiantes"
            );

            Directory.CreateDirectory(carpetaFotos);

            string nombreArchivo = $"{Guid.NewGuid():N}{extension}";

            nuevaFotoRuta = Path.Combine(
                carpetaFotos,
                nombreArchivo
            );

            nuevaFotoUrl = $"/uploads/estudiantes/{nombreArchivo}";

            try
            {
                await using var archivo = new FileStream(
                    nuevaFotoRuta,
                    FileMode.CreateNew,
                    FileAccess.Write
                );

                await foto.CopyToAsync(archivo);

                estudiante.FotoUrl = nuevaFotoUrl;
            }
            catch
            {
                if (File.Exists(nuevaFotoRuta))
                    File.Delete(nuevaFotoRuta);

                throw;
            }
        }

        // Actualizar los datos personales del estudiante.
        estudiante.Documento = documento;
        estudiante.Nombres = request.Nombres.Trim();
        estudiante.Apellidos = request.Apellidos.Trim();

        try
        {
            await _context.SaveChangesAsync();
        }
        catch
        {
            // Si falla SQL Server, eliminar la fotografía nueva.
            if (nuevaFotoRuta is not null &&
                File.Exists(nuevaFotoRuta))
            {
                File.Delete(nuevaFotoRuta);
            }

            throw;
        }

        // Eliminar la fotografía anterior después de guardar la nueva.
        if (nuevaFotoUrl is not null)
        {
            EliminarFotoAnterior(fotoAnterior);
        }

        return await ObtenerPerfilAsync(usuarioId);
    }

    // Eliminar únicamente fotografías almacenadas en nuestra carpeta.
    private void EliminarFotoAnterior(string? fotoUrl)
    {
        if (string.IsNullOrWhiteSpace(fotoUrl))
            return;

        string nombreArchivo = Path.GetFileName(fotoUrl);

        if (string.IsNullOrWhiteSpace(nombreArchivo))
            return;

        string carpetaFotos = Path.Combine(
            _environment.WebRootPath ??
            Path.Combine(_environment.ContentRootPath, "wwwroot"),
            "uploads",
            "estudiantes"
        );

        string rutaAnterior = Path.Combine(
            carpetaFotos,
            nombreArchivo
        );

        if (File.Exists(rutaAnterior))
            File.Delete(rutaAnterior);
    }
}
