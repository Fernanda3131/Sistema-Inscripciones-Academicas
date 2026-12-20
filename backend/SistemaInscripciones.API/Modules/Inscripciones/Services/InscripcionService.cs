
using Microsoft.EntityFrameworkCore;
using Microsoft.Data.SqlClient;
using SistemaInscripciones.API.Data;
using SistemaInscripciones.API.Modules.Inscripciones.DTOs;

namespace SistemaInscripciones.API.Modules.Inscripciones.Services;

public class InscripcionService : IInscripcionService
{
    private readonly ApplicationDbContext _context;

    private const int MaximoMaterias = 3;
    private const int MaximoCreditos = 9;

    public InscripcionService(ApplicationDbContext context)
    {
        _context = context;
    }

    // Crear una inscripción.
    public async Task<InscripcionResponse> CrearAsync(
        int usuarioId,
        CrearInscripcionRequest request)
    {
        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        try
        {
            // Bloquear la fila del estudiante para serializar
            // las inscripciones simultáneas de ese estudiante.
            var estudiante = await _context.Estudiantes
                .FromSqlInterpolated($@"
                    SELECT *
                    FROM Estudiantes WITH (UPDLOCK, HOLDLOCK)
                    WHERE UsuarioId = {usuarioId}")
                .FirstOrDefaultAsync();

            if (estudiante is null)
            {
                throw new KeyNotFoundException(
                    "No se encontró el estudiante.");
            }

            // Buscar la materia y su profesor.
            var materia = await _context.Materias
                .Include(m => m.Profesor)
                .FirstOrDefaultAsync(
                    m => m.MateriaId == request.MateriaId);

            if (materia is null)
            {
                throw new KeyNotFoundException(
                    "La materia seleccionada no existe.");
            }

            // Comprobar si ya está inscrito en esa materia.
            bool materiaDuplicada = await _context.Inscripciones
                .AnyAsync(i =>
                    i.EstudianteId == estudiante.EstudianteId &&
                    i.MateriaId == materia.MateriaId);

            if (materiaDuplicada)
            {
                throw new InvalidOperationException(
                    "Ya estás inscrito en esta materia.");
            }

            // Consultar las inscripciones actuales.
            var inscripciones = await _context.Inscripciones
                .Where(i => i.EstudianteId == estudiante.EstudianteId)
                .Select(i => new
                {
                    i.MateriaId,
                    i.Materia.Creditos,
                    i.Materia.ProfesorId
                })
                .ToListAsync();

            // Validar máximo de materias.
            if (inscripciones.Count >= MaximoMaterias)
            {
                throw new InvalidOperationException(
                    "No puedes inscribir más de 3 materias.");
            }

            // Validar máximo de créditos.
            int creditosActuales =
                inscripciones.Sum(i => i.Creditos);

            if (creditosActuales + materia.Creditos > MaximoCreditos)
            {
                throw new InvalidOperationException(
                    "No puedes superar los 9 créditos.");
            }

            // Validar que no repita profesor.
            bool profesorDuplicado = inscripciones.Any(
                i => i.ProfesorId == materia.ProfesorId);

            if (profesorDuplicado)
            {
                throw new InvalidOperationException(
                    "No puedes inscribir dos materias impartidas por el mismo profesor.");
            }

            // Crear inscripción.
            var inscripcion = new Inscripcion
            {
                EstudianteId = estudiante.EstudianteId,
                MateriaId = materia.MateriaId,
                FechaInscripcion = DateTime.UtcNow
            };

            _context.Inscripciones.Add(inscripcion);

            await _context.SaveChangesAsync();

            await transaction.CommitAsync();

            return new InscripcionResponse
            {
                InscripcionId = inscripcion.InscripcionId,
                MateriaId = materia.MateriaId,
                NombreMateria = materia.Nombre,
                Creditos = materia.Creditos,
                ProfesorId = materia.ProfesorId,
                NombreProfesor =
                    $"{materia.Profesor.Nombres} {materia.Profesor.Apellidos}",
                FechaInscripcion = inscripcion.FechaInscripcion
            };
        }
        catch (DbUpdateException ex)
        {
            await transaction.RollbackAsync();

            // Protección adicional mediante el índice UNIQUE.
            if (ex.InnerException is SqlException sqlException &&
                (sqlException.Number == 2601 ||
                 sqlException.Number == 2627))
            {
                throw new InvalidOperationException(
                    "Ya existe una inscripción para esta materia.",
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

    // Consultar todas las inscripciones del estudiante.
    public async Task<List<InscripcionResponse>>
        ObtenerMisInscripcionesAsync(int usuarioId)
    {
        return await _context.Inscripciones
            .AsNoTracking()
            .Where(i => i.Estudiante.UsuarioId == usuarioId)
            .OrderByDescending(i => i.FechaInscripcion)
            .Select(i => new InscripcionResponse
            {
                InscripcionId = i.InscripcionId,
                MateriaId = i.MateriaId,
                NombreMateria = i.Materia.Nombre,
                Creditos = i.Materia.Creditos,
                ProfesorId = i.Materia.ProfesorId,
                NombreProfesor =
                    i.Materia.Profesor.Nombres + " " +
                    i.Materia.Profesor.Apellidos,
                FechaInscripcion = i.FechaInscripcion
            })
            .ToListAsync();
    }

    // Consultar una inscripción específica del estudiante.
    public async Task<InscripcionResponse?> ObtenerPorIdAsync(
        int usuarioId,
        int inscripcionId)
    {
        return await _context.Inscripciones
            .AsNoTracking()
            .Where(i =>
                i.InscripcionId == inscripcionId &&
                i.Estudiante.UsuarioId == usuarioId)
            .Select(i => new InscripcionResponse
            {
                InscripcionId = i.InscripcionId,
                MateriaId = i.MateriaId,
                NombreMateria = i.Materia.Nombre,
                Creditos = i.Materia.Creditos,
                ProfesorId = i.Materia.ProfesorId,
                NombreProfesor =
                    i.Materia.Profesor.Nombres + " " +
                    i.Materia.Profesor.Apellidos,
                FechaInscripcion = i.FechaInscripcion
            })
            .FirstOrDefaultAsync();
    }

    // Cancelar una inscripción propia.
    public async Task<bool> CancelarAsync(
        int usuarioId,
        int inscripcionId)
    {
        var inscripcion = await _context.Inscripciones
            .FirstOrDefaultAsync(i =>
                i.InscripcionId == inscripcionId &&
                i.Estudiante.UsuarioId == usuarioId);

        if (inscripcion is null)
        {
            return false;
        }

        _context.Inscripciones.Remove(inscripcion);

        await _context.SaveChangesAsync();

        return true;
    }
    public async Task<List<CompaneroResponse>> ObtenerCompanerosAsync(
    int usuarioId,
    int materiaId)
{
    // Buscar al estudiante autenticado.
    var estudiante = await _context.Estudiantes
        .AsNoTracking()
        .FirstOrDefaultAsync(e => e.UsuarioId == usuarioId);

    if (estudiante == null)
        throw new UnauthorizedAccessException(
            "No se encontró el estudiante autenticado.");

    // Verificar que la materia exista.
    bool materiaExiste = await _context.Materias
        .AnyAsync(m => m.MateriaId == materiaId);

    if (!materiaExiste)
        throw new KeyNotFoundException(
            "La materia solicitada no existe.");

    // Verificar que el estudiante esté inscrito en esa materia.
    bool estaInscrito = await _context.Inscripciones
        .AnyAsync(i =>
            i.EstudianteId == estudiante.EstudianteId &&
            i.MateriaId == materiaId);

    if (!estaInscrito)
        throw new UnauthorizedAccessException(
            "Debes estar inscrito en esta materia para consultar a tus compañeros.");

    // Obtener los demás estudiantes inscritos.
    return await _context.Inscripciones
        .AsNoTracking()
        .Where(i =>
            i.MateriaId == materiaId &&
            i.EstudianteId != estudiante.EstudianteId)
        .Select(i => new CompaneroResponse
        {
            Nombres = i.Estudiante.Nombres,
            Apellidos = i.Estudiante.Apellidos
        })
        .OrderBy(c => c.Nombres)
        .ThenBy(c => c.Apellidos)
        .ToListAsync();
}


    // Consultar los estudiantes inscritos en una materia del profesor.
    public async Task<List<CompaneroResponse>>
        ObtenerEstudiantesPorMateriaProfesorAsync(
            int usuarioId,
            int materiaId)
    {
        // Verificar que la materia exista.
        bool materiaExiste = await _context.Materias
            .AnyAsync(m => m.MateriaId == materiaId);

        if (!materiaExiste)
        {
            throw new KeyNotFoundException(
                "La materia solicitada no existe.");
        }

        // Verificar que la materia pertenezca al profesor autenticado.
        bool materiaPerteneceAlProfesor = await _context.Materias
            .AnyAsync(m =>
                m.MateriaId == materiaId &&
                m.Profesor.UsuarioId == usuarioId);

        if (!materiaPerteneceAlProfesor)
        {
            throw new UnauthorizedAccessException(
                "No tienes permiso para consultar los estudiantes de esta materia.");
        }

        // Obtener los estudiantes inscritos en la materia.
        return await _context.Inscripciones
            .AsNoTracking()
            .Where(i => i.MateriaId == materiaId)
            .Select(i => new CompaneroResponse
            {
                Nombres = i.Estudiante.Nombres,
                Apellidos = i.Estudiante.Apellidos
            })
            .OrderBy(e => e.Nombres)
            .ThenBy(e => e.Apellidos)
            .ToListAsync();
    }

}
