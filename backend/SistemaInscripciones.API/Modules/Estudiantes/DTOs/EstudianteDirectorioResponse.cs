namespace SistemaInscripciones.API.Modules.Estudiantes.DTOs;

public class EstudianteDirectorioResponse
{
    public int EstudianteId { get; set; }

    public string Nombres { get; set; } = string.Empty;

    public string Apellidos { get; set; } = string.Empty;

    public string? FotoUrl { get; set; }
}

public class EstudianteDirectorioPaginadoResponse
{
    public List<EstudianteDirectorioResponse> Estudiantes { get; set; } = [];

    public int TotalRegistros { get; set; }

    public int Pagina { get; set; }

    public int TamanoPagina { get; set; }

    public int TotalPaginas { get; set; }
}