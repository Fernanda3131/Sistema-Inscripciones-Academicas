namespace SistemaInscripciones.API.Modules.Estudiantes.DTOs;

public class EstudianteAdministracionResponse
{
    public List<EstudianteAdministracionItemResponse> Estudiantes { get; set; } = [];

    public int TotalRegistros { get; set; }

    public int Pagina { get; set; }

    public int TamanoPagina { get; set; }

    public int TotalPaginas { get; set; }
}

public class EstudianteAdministracionItemResponse
{
    public int EstudianteId { get; set; }

    public string Documento { get; set; } = string.Empty;

    public string Nombres { get; set; } = string.Empty;

    public string Apellidos { get; set; } = string.Empty;

    public string Correo { get; set; } = string.Empty;

    public string? FotoUrl { get; set; }

    public bool Activo { get; set; }
}