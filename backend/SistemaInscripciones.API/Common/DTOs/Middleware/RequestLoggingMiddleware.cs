
namespace SistemaInscripciones.API.Common.Middleware;

public class RequestLoggingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<RequestLoggingMiddleware> _logger;

    public RequestLoggingMiddleware(
        RequestDelegate next,
        ILogger<RequestLoggingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var tiempoInicio = DateTime.UtcNow;

        await _next(context);

        var duracion = (DateTime.UtcNow - tiempoInicio).TotalMilliseconds;

        var metodo = context.Request.Method;
        var ruta = context.Request.Path;
        var estado = context.Response.StatusCode;

        var nivel = estado >= 500
            ? LogLevel.Error
            : estado >= 400
                ? LogLevel.Warning
                : LogLevel.Information;

        _logger.Log(
            nivel,
            "[{Metodo}] {Ruta} - {Estado} - {Duracion} ms",
            metodo,
            ruta,
            estado,
            duracion
        );
    }
}
