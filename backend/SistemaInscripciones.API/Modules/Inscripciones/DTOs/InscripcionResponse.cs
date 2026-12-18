namespace SistemaInscripciones.API.Modules.Inscripciones.DTOs;

public class InscripcionResponse
{
    public int InscripcionId { get; set; }
    public int MateriaId { get; set; }
    public string NombreMateria { get; set; } = string.Empty;
    public int Creditos { get; set; }
    public int ProfesorId { get; set; }
    public string NombreProfesor { get; set; } = string.Empty;
    public DateTime FechaInscripcion { get; set; }

}