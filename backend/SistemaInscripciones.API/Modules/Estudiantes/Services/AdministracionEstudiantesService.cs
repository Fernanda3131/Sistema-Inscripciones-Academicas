using Microsoft.EntityFrameworkCore;
using SistemaInscripciones.API.Data;
using SistemaInscripciones.API.Modules.Estudiantes.DTOs;

namespace SistemaInscripciones.API.Modules.Estudiantes.Services;

public class AdministracionEstudiantesService : IAdministracionEstudiantesService
{
    private const int TamanoPaginaMaximo = 50;

    private readonly ApplicationDbContext _context;

    public AdministracionEstudiantesService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<EstudianteAdministracionResponse> ObtenerEstudiantesAsync(
        int pagina,
        int tamanoPagina,
        string? busqueda)
    {
        if (pagina < 1)
            throw new ArgumentOutOfRangeException(nameof(pagina));

        if (tamanoPagina < 1 || tamanoPagina > TamanoPaginaMaximo)
            throw new ArgumentOutOfRangeException(nameof(tamanoPagina));

        var consulta = _context.Estudiantes.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(busqueda))
        {
            var termino = busqueda.Trim();

            consulta = consulta.Where(e =>
                e.Nombres.Contains(termino) ||
                e.Apellidos.Contains(termino) ||
                e.Documento.Contains(termino));
        }

        var totalRegistros = await consulta.CountAsync();

        var estudiantes = await consulta
            .OrderBy(e => e.Apellidos)
            .ThenBy(e => e.Nombres)
            .Skip((pagina - 1) * tamanoPagina)
            .Take(tamanoPagina)
            .Select(e => new EstudianteAdministracionItemResponse
            {
                EstudianteId = e.EstudianteId,
                Documento = e.Documento,
                Nombres = e.Nombres,
                Apellidos = e.Apellidos,
                Correo = e.Usuario.Correo,
                FotoUrl = e.FotoUrl,
                Activo = e.Usuario.Activo
            })
            .ToListAsync();

        return new EstudianteAdministracionResponse
        {
            Estudiantes = estudiantes,
            TotalRegistros = totalRegistros,
            Pagina = pagina,
            TamanoPagina = tamanoPagina,
            TotalPaginas = (int)Math.Ceiling(
                totalRegistros / (double)tamanoPagina)
        };
    }

    public async Task<EstudianteAdministracionDetalleResponse?> ObtenerDetalleAsync(
        int estudianteId)
    {
        return await _context.Estudiantes
            .AsNoTracking()
            .Where(e => e.EstudianteId == estudianteId)
            .Select(e => new EstudianteAdministracionDetalleResponse
            {
                EstudianteId = e.EstudianteId,
                UsuarioId = e.UsuarioId,
                Documento = e.Documento,
                Nombres = e.Nombres,
                Apellidos = e.Apellidos,
                Correo = e.Usuario.Correo,
                FotoUrl = e.FotoUrl,
                Activo = e.Usuario.Activo,
                FechaRegistro = e.Usuario.FechaRegistro
            })
            .FirstOrDefaultAsync();
    }

    public async Task<bool> CambiarEstadoAsync(
        int estudianteId,
        bool activo)
    {
        var estudiante = await _context.Estudiantes
            .Include(e => e.Usuario)
            .FirstOrDefaultAsync(e => e.EstudianteId == estudianteId);

        if (estudiante is null)
            return false;

        if (estudiante.Usuario.Activo == activo)
            return true;

        estudiante.Usuario.Activo = activo;

        await _context.SaveChangesAsync();

        return true;
    }
    public async Task<bool> ActualizarAsync(
    int estudianteId,
    ActualizarEstudianteAdministracionRequest request)
    {
        var estudiante = await _context.Estudiantes
            .Include(e => e.Usuario)
            .FirstOrDefaultAsync(e => e.EstudianteId == estudianteId);

        if (estudiante is null)
            return false;

        string documento = request.Documento.Trim();
        string nombres = request.Nombres.Trim();
        string apellidos = request.Apellidos.Trim();
        string correo = request.Correo.Trim();

        bool documentoExiste = await _context.Estudiantes
            .AnyAsync(e =>
                e.Documento == documento &&
                e.EstudianteId != estudianteId);

        if (documentoExiste)
        {
            throw new InvalidOperationException(
                "El documento ya está registrado.");
        }

        bool correoExiste = await _context.Usuarios
            .AnyAsync(u =>
                u.Correo == correo &&
                u.UsuarioId != estudiante.UsuarioId);

        if (correoExiste)
        {
            throw new InvalidOperationException(
                "El correo electrónico ya está registrado.");
        }

        estudiante.Documento = documento;
        estudiante.Nombres = nombres;
        estudiante.Apellidos = apellidos;
        estudiante.Usuario.Correo = correo;

        await _context.SaveChangesAsync();

        return true;
    }
}