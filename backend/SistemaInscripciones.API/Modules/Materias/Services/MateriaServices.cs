
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using SistemaInscripciones.API.Data;
using SistemaInscripciones.API.Modules.Materias.DTOs;
using SistemaInscripciones.API.Modules.Profesores;

namespace SistemaInscripciones.API.Modules.Materias.Services;

public class MateriaService : IMateriaService
{
    private const long TamanoMaximoImagen = 5 * 1024 * 1024;

    private readonly ApplicationDbContext _context;
    private readonly IWebHostEnvironment _environment;

    public MateriaService(
        ApplicationDbContext context,
        IWebHostEnvironment environment)
    {
        _context = context;
        _environment = environment;
    }

    // CREAR MATERIA
    public async Task<MateriaResponse> CrearAsync(
        CrearMateriaRequest request)
    {
        string? nuevaFotoUrl = null;

        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        try
        {
            var profesor = await ObtenerProfesorBloqueadoAsync(
                request.ProfesorId);

            if (profesor == null)
            {
                throw new KeyNotFoundException(
                    "El profesor seleccionado no existe.");
            }

            if (!profesor.Usuario.Activo)
            {
                throw new InvalidOperationException(
                    "No puedes asignar materias a un profesor inactivo.");
            }

            string nombre = request.Nombre.Trim();

            bool nombreExiste = await _context.Materias
                .AnyAsync(m => m.Nombre == nombre);

            if (nombreExiste)
            {
                throw new InvalidOperationException(
                    "Ya existe una materia con ese nombre.");
            }

            int cantidadMaterias = await _context.Materias
                .CountAsync(m => m.ProfesorId == request.ProfesorId);

            if (cantidadMaterias >= 2)
            {
                throw new InvalidOperationException(
                    "El profesor ya tiene asignadas dos materias.");
            }

            nuevaFotoUrl = await GuardarImagenAsync(request.Foto);

            var materia = new Materia
            {
                Nombre = nombre,
                Descripcion = request.Descripcion.Trim(),
                FotoUrl = nuevaFotoUrl,
                Creditos = 3,
                ProfesorId = request.ProfesorId,
                Profesor = profesor
            };

            _context.Materias.Add(materia);

            await _context.SaveChangesAsync();

            var respuesta = MapearRespuesta(materia);

            await transaction.CommitAsync();

            return respuesta;
        }
        catch (DbUpdateException ex)
        {
            EliminarImagenDelServidor(nuevaFotoUrl);

            var sqlException = ObtenerSqlException(ex);

            if (sqlException?.Number == 2601 ||
                sqlException?.Number == 2627)
            {
                throw new InvalidOperationException(
                    "Ya existe una materia con ese nombre.");
            }

            throw;
        }
        catch
        {
            EliminarImagenDelServidor(nuevaFotoUrl);
            throw;
        }
    }

    // OBTENER TODAS LAS MATERIAS
    public async Task<List<MateriaResponse>> ObtenerTodasAsync()
    {
        return await _context.Materias
            .AsNoTracking()
            .Select(m => new MateriaResponse
            {
                MateriaId = m.MateriaId,
                Nombre = m.Nombre,
                Descripcion = m.Descripcion,
                FotoUrl = m.FotoUrl,
                Creditos = m.Creditos,
                ProfesorId = m.ProfesorId,
                NombreProfesor = m.Profesor.Nombres,
                ApellidosProfesor = m.Profesor.Apellidos
            })
            .OrderBy(m => m.Nombre)
            .ToListAsync();
    }

    // OBTENER MATERIA POR ID
    public async Task<MateriaResponse?> ObtenerPorIdAsync(
        int materiaId)
    {
        return await _context.Materias
            .AsNoTracking()
            .Where(m => m.MateriaId == materiaId)
            .Select(m => new MateriaResponse
            {
                MateriaId = m.MateriaId,
                Nombre = m.Nombre,
                Descripcion = m.Descripcion,
                FotoUrl = m.FotoUrl,
                Creditos = m.Creditos,
                ProfesorId = m.ProfesorId,
                NombreProfesor = m.Profesor.Nombres,
                ApellidosProfesor = m.Profesor.Apellidos
            })
            .FirstOrDefaultAsync();
    }

    // ACTUALIZAR MATERIA
    public async Task<MateriaResponse?> ActualizarAsync(
        int materiaId,
        ActualizarMateriaRequest request)
    {
        string? nuevaFotoUrl = null;
        string? fotoAnterior = null;

        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        try
        {
            var materia = await _context.Materias
                .FirstOrDefaultAsync(m => m.MateriaId == materiaId);

            if (materia == null)
            {
                return null;
            }

            fotoAnterior = materia.FotoUrl;

            var profesor = await ObtenerProfesorBloqueadoAsync(
                request.ProfesorId);

            if (profesor == null)
            {
                throw new KeyNotFoundException(
                    "El profesor seleccionado no existe.");
            }

            if (!profesor.Usuario.Activo)
            {
                throw new InvalidOperationException(
                    "No puedes asignar materias a un profesor inactivo.");
            }

            string nombre = request.Nombre.Trim();

            bool nombreExiste = await _context.Materias
                .AnyAsync(m =>
                    m.MateriaId != materiaId &&
                    m.Nombre == nombre);

            if (nombreExiste)
            {
                throw new InvalidOperationException(
                    "Ya existe otra materia con ese nombre.");
            }

            int cantidadMaterias = await _context.Materias
                .CountAsync(m =>
                    m.ProfesorId == request.ProfesorId &&
                    m.MateriaId != materiaId);

            if (cantidadMaterias >= 2)
            {
                throw new InvalidOperationException(
                    "El profesor ya tiene asignadas dos materias.");
            }

            // Guardar una nueva fotografía únicamente si fue seleccionada.
            if (request.Foto != null)
            {
                nuevaFotoUrl = await GuardarImagenAsync(request.Foto);
            }

            materia.Nombre = nombre;
            materia.Descripcion = request.Descripcion.Trim();
            materia.ProfesorId = request.ProfesorId;
            materia.Profesor = profesor;

            // Conservar la fotografía anterior si no se seleccionó otra.
            if (nuevaFotoUrl != null)
            {
                materia.FotoUrl = nuevaFotoUrl;
            }

            await _context.SaveChangesAsync();

            var respuesta = MapearRespuesta(materia);

            await transaction.CommitAsync();

            // Eliminar la fotografía anterior después de confirmar
            // la actualización en SQL Server.
            if (nuevaFotoUrl != null)
            {
                EliminarImagenDelServidor(fotoAnterior);
            }

            return respuesta;
        }
        catch (DbUpdateException ex)
        {
            EliminarImagenDelServidor(nuevaFotoUrl);

            var sqlException = ObtenerSqlException(ex);

            if (sqlException?.Number == 2601 ||
                sqlException?.Number == 2627)
            {
                throw new InvalidOperationException(
                    "Ya existe otra materia con ese nombre.");
            }

            throw;
        }
        catch
        {
            EliminarImagenDelServidor(nuevaFotoUrl);
            throw;
        }
    }

    // ELIMINAR MATERIA
    public async Task<bool> EliminarAsync(int materiaId)
    {
        var materia = await _context.Materias
            .FirstOrDefaultAsync(m => m.MateriaId == materiaId);

        if (materia == null)
        {
            return false;
        }

        bool tieneInscripciones = await _context.Inscripciones
            .AnyAsync(i => i.MateriaId == materiaId);

        if (tieneInscripciones)
        {
            throw new InvalidOperationException(
                "No puedes eliminar una materia que tiene inscripciones asociadas.");
        }

        _context.Materias.Remove(materia);

        try
        {
            await _context.SaveChangesAsync();

            EliminarImagenDelServidor(materia.FotoUrl);

            return true;
        }
        catch (DbUpdateException ex)
        {
            if (ObtenerSqlException(ex)?.Number == 547)
            {
                throw new InvalidOperationException(
                    "No puedes eliminar esta materia porque tiene registros relacionados.");
            }

            throw;
        }
    }

    // GUARDAR IMAGEN EN EL SERVIDOR
    private async Task<string?> GuardarImagenAsync(IFormFile? archivo)
    {
        if (archivo == null)
        {
            return null;
        }

        if (archivo.Length == 0)
        {
            throw new InvalidOperationException(
                "El archivo seleccionado está vacío.");
        }

        if (archivo.Length > TamanoMaximoImagen)
        {
            throw new InvalidOperationException(
                "La imagen no puede superar los 5 MB.");
        }

        await using var stream = archivo.OpenReadStream();

        byte[] encabezado = new byte[12];

        int bytesLeidos = await stream.ReadAsync(
            encabezado.AsMemory(0, encabezado.Length));

        string? extension = ObtenerExtensionImagen(
            encabezado,
            bytesLeidos);

        if (extension == null)
        {
            throw new InvalidOperationException(
                "Solo se permiten imágenes JPG, PNG o WEBP válidas.");
        }

        string carpeta = Path.Combine(
            _environment.ContentRootPath,
            "wwwroot",
            "uploads",
            "materias");

        Directory.CreateDirectory(carpeta);

        string nombreArchivo = $"{Guid.NewGuid():N}{extension}";

        string rutaCompleta = Path.Combine(
            carpeta,
            nombreArchivo);

        try
        {
            stream.Position = 0;

            await using var archivoDestino = new FileStream(
                rutaCompleta,
                FileMode.CreateNew,
                FileAccess.Write,
                FileShare.None,
                bufferSize: 81920,
                useAsync: true);

            await stream.CopyToAsync(archivoDestino);

            return $"/uploads/materias/{nombreArchivo}";
        }
        catch
        {
            EliminarImagenDelServidor(
                $"/uploads/materias/{nombreArchivo}");

            throw;
        }
    }

    // VALIDAR FORMATO REAL DE LA IMAGEN
    private static string? ObtenerExtensionImagen(
        byte[] encabezado,
        int bytesLeidos)
    {
        // JPG
        if (bytesLeidos >= 3 &&
            encabezado[0] == 0xFF &&
            encabezado[1] == 0xD8 &&
            encabezado[2] == 0xFF)
        {
            return ".jpg";
        }

        // PNG
        if (bytesLeidos >= 8 &&
            encabezado[0] == 0x89 &&
            encabezado[1] == 0x50 &&
            encabezado[2] == 0x4E &&
            encabezado[3] == 0x47 &&
            encabezado[4] == 0x0D &&
            encabezado[5] == 0x0A &&
            encabezado[6] == 0x1A &&
            encabezado[7] == 0x0A)
        {
            return ".png";
        }

        // WEBP
        if (bytesLeidos >= 12 &&
            encabezado[0] == 0x52 &&
            encabezado[1] == 0x49 &&
            encabezado[2] == 0x46 &&
            encabezado[3] == 0x46 &&
            encabezado[8] == 0x57 &&
            encabezado[9] == 0x45 &&
            encabezado[10] == 0x42 &&
            encabezado[11] == 0x50)
        {
            return ".webp";
        }

        return null;
    }

    // ELIMINAR IMAGEN DEL SERVIDOR
    private void EliminarImagenDelServidor(string? fotoUrl)
    {
        if (string.IsNullOrWhiteSpace(fotoUrl) ||
            !fotoUrl.StartsWith(
                "/uploads/materias/",
                StringComparison.OrdinalIgnoreCase))
        {
            return;
        }

        string nombreArchivo = Path.GetFileName(fotoUrl);

        if (string.IsNullOrWhiteSpace(nombreArchivo))
        {
            return;
        }

        string rutaCompleta = Path.Combine(
            _environment.ContentRootPath,
            "wwwroot",
            "uploads",
            "materias",
            nombreArchivo);

        try
        {
            if (File.Exists(rutaCompleta))
            {
                File.Delete(rutaCompleta);
            }
        }
        catch (IOException)
        {
            // No ocultar el resultado de la operación principal.
        }
        catch (UnauthorizedAccessException)
        {
            // No ocultar el resultado de la operación principal.
        }
    }

    // OBTENER PROFESOR CON BLOQUEO DE SQL SERVER
    private async Task<Profesor?> ObtenerProfesorBloqueadoAsync(
        int profesorId)
    {
        return await _context.Profesores
            .FromSqlInterpolated($@"
                SELECT *
                FROM dbo.Profesores WITH (UPDLOCK, HOLDLOCK)
                WHERE ProfesorId = {profesorId}")
            .Include(p => p.Usuario)
            .FirstOrDefaultAsync();
    }

    // MAPEAR ENTIDAD A DTO
    private static MateriaResponse MapearRespuesta(Materia materia)
    {
        return new MateriaResponse
        {
            MateriaId = materia.MateriaId,
            Nombre = materia.Nombre,
            Descripcion = materia.Descripcion,
            FotoUrl = materia.FotoUrl,
            Creditos = materia.Creditos,
            ProfesorId = materia.ProfesorId,
            NombreProfesor = materia.Profesor.Nombres,
            ApellidosProfesor = materia.Profesor.Apellidos
        };
    }

    // OBTENER ERROR SQL
    private static SqlException? ObtenerSqlException(Exception ex)
    {
        Exception? excepcionActual = ex;

        while (excepcionActual != null)
        {
            if (excepcionActual is SqlException sqlException)
            {
                return sqlException;
            }

            excepcionActual = excepcionActual.InnerException;
        }

        return null;
    }

    // OBTENER MATERIAS ASIGNADAS AL PROFESOR AUTENTICADO
    public async Task<List<MateriaResponse>> ObtenerMisMateriasAsync(
        int usuarioId)
    {
        return await _context.Materias
            .AsNoTracking()
            .Where(m => m.Profesor.UsuarioId == usuarioId)
            .Select(m => new MateriaResponse
            {
                MateriaId = m.MateriaId,
                Nombre = m.Nombre,
                Descripcion = m.Descripcion,
                FotoUrl = m.FotoUrl,
                Creditos = m.Creditos,
                ProfesorId = m.ProfesorId,
                NombreProfesor = m.Profesor.Nombres,
                ApellidosProfesor = m.Profesor.Apellidos
            })
            .OrderBy(m => m.Nombre)
            .ToListAsync();
    }
    // OBTENER MATERIA POR ID PARA EL PROFESOR AUTENTICADO
    public async Task<MateriaResponse?> ObtenerPorIdProfesorAsync(
        int usuarioId,
        int materiaId)
    {
        bool materiaExiste = await _context.Materias
            .AnyAsync(m => m.MateriaId == materiaId);

        if (!materiaExiste)
        {
            return null;
        }

        bool perteneceAlProfesor = await _context.Materias
            .AnyAsync(m =>
                m.MateriaId == materiaId &&
                m.Profesor.UsuarioId == usuarioId);

        if (!perteneceAlProfesor)
        {
            throw new UnauthorizedAccessException(
                "No tienes permiso para consultar esta materia.");
        }

        return await ObtenerPorIdAsync(materiaId);
    }

}
