
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using SistemaInscripciones.API.Data;
using SistemaInscripciones.API.Modules.Materias.DTOs;
using SistemaInscripciones.API.Modules.Profesores;

namespace SistemaInscripciones.API.Modules.Materias.Services;

public class MateriaService : IMateriaService
{
    private readonly ApplicationDbContext _context;

    public MateriaService(ApplicationDbContext context)
    {
        _context = context;
    }

    // CREAR MATERIA
    public async Task<MateriaResponse> CrearAsync(
        CrearMateriaRequest request)
    {
        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        try
        {
            // Bloquear el registro del profesor para evitar
            // superar el límite de dos materias simultáneamente.
            var profesor = await ObtenerProfesorBloqueadoAsync(
                request.ProfesorId);

            if (profesor == null)
                throw new KeyNotFoundException(
                    "El profesor seleccionado no existe.");

            if (!profesor.Usuario.Activo)
                throw new InvalidOperationException(
                    "No puedes asignar materias a un profesor inactivo.");

            // Validar nombre duplicado.
            string nombre = request.Nombre.Trim();

            bool nombreExiste = await _context.Materias
                .AnyAsync(m => m.Nombre == nombre);

            if (nombreExiste)
                throw new InvalidOperationException(
                    "Ya existe una materia con ese nombre.");

            // Validar máximo de dos materias por profesor.
            int cantidadMaterias = await _context.Materias
                .CountAsync(m => m.ProfesorId == request.ProfesorId);

            if (cantidadMaterias >= 2)
                throw new InvalidOperationException(
                    "El profesor ya tiene asignadas dos materias.");

            var materia = new Materia
            {
                Nombre = nombre,
                Descripcion = request.Descripcion.Trim(),
                FotoUrl = request.FotoUrl?.Trim(),
                Creditos = 3,
                ProfesorId = request.ProfesorId,
                Profesor = profesor
            };

            _context.Materias.Add(materia);

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return MapearRespuesta(materia);
        }
        catch (DbUpdateException ex)
        {
            var sqlException = ObtenerSqlException(ex);

            if (sqlException?.Number == 2601 ||
                sqlException?.Number == 2627)
            {
                throw new InvalidOperationException(
                    "Ya existe una materia con ese nombre.");
            }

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
        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        try
        {
            var materia = await _context.Materias
                .FirstOrDefaultAsync(m => m.MateriaId == materiaId);

            if (materia == null)
                return null;

            var profesor = await ObtenerProfesorBloqueadoAsync(
                request.ProfesorId);

            if (profesor == null)
                throw new KeyNotFoundException(
                    "El profesor seleccionado no existe.");

            if (!profesor.Usuario.Activo)
                throw new InvalidOperationException(
                    "No puedes asignar materias a un profesor inactivo.");

            string nombre = request.Nombre.Trim();

            bool nombreExiste = await _context.Materias
                .AnyAsync(m =>
                    m.MateriaId != materiaId &&
                    m.Nombre == nombre);

            if (nombreExiste)
                throw new InvalidOperationException(
                    "Ya existe otra materia con ese nombre.");

            // Validar límite de materias del nuevo profesor.
            int cantidadMaterias = await _context.Materias
                .CountAsync(m =>
                    m.ProfesorId == request.ProfesorId &&
                    m.MateriaId != materiaId);

            if (cantidadMaterias >= 2)
                throw new InvalidOperationException(
                    "El profesor ya tiene asignadas dos materias.");

            materia.Nombre = nombre;
            materia.Descripcion = request.Descripcion.Trim();
            materia.FotoUrl = request.FotoUrl?.Trim();
            materia.ProfesorId = request.ProfesorId;
            materia.Creditos = 3;

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            materia.Profesor = profesor;

            return MapearRespuesta(materia);
        }
        catch (DbUpdateException ex)
        {
            var sqlException = ObtenerSqlException(ex);

            if (sqlException?.Number == 2601 ||
                sqlException?.Number == 2627)
            {
                throw new InvalidOperationException(
                    "Ya existe una materia con ese nombre.");
            }

            throw;
        }
    }

    // ELIMINAR MATERIA
    public async Task<bool> EliminarAsync(int materiaId)
    {
        var materia = await _context.Materias
            .FirstOrDefaultAsync(m => m.MateriaId == materiaId);

        if (materia == null)
            return false;

        bool tieneInscripciones = await _context.Inscripciones
            .AnyAsync(i => i.MateriaId == materiaId);

        if (tieneInscripciones)
            throw new InvalidOperationException(
                "No puedes eliminar una materia que tiene inscripciones asociadas.");

        _context.Materias.Remove(materia);

        try
        {
            await _context.SaveChangesAsync();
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
        while (ex != null)
        {
            if (ex is SqlException sqlException)
                return sqlException;

            ex = ex.InnerException!;
        }

        return null;
    }
}
