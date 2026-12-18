namespace SistemaInscripciones.API.Modules.Materias.DTOs;

public class MateriaResponse
{
    public int MateriaId { get; set;} 
    public string Nombre { get; set; } = string.Empty;
    public string Descripcion { get; set; } = string.Empty;
    public string? FotoUrl { get; set; } 
    public int Creditos  { get; set; } 
    public int ProfesorId { get; set; }
    public string NombreProfesor { get; set; } = string.Empty;
    public string ApellidosProfesor { get; set; } = string.Empty;
}