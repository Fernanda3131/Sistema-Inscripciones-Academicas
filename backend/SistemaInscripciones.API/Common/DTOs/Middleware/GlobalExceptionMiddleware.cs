using SistemaInscripciones.API.Common.DTOs;

namespace SistemaInscripciones.API.Common.Middleware;

public class GlobalExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionMiddleware> _logger;

    public GlobalExceptionMiddleware(
        RequestDelegate next,
        ILogger<GlobalExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception exception)
        {
            _logger.LogError(
                exception,
                "Error no controlado durante la solicitud {Path}",
                context.Request.Path
            );

            if (context.Response.HasStarted)
            {
                throw;
            }

            var (statusCode, mensaje) = ObtenerRespuesta(exception);

            context.Response.Clear();
            context.Response.StatusCode = statusCode;

            await context.Response.WriteAsJsonAsync(
                new ApiResponse<object>(
                    false,
                    mensaje
                )
            );
        }
    }

    private static (int StatusCode, string Mensaje) ObtenerRespuesta(
        Exception exception)
    {
        return exception switch
        {
            ArgumentException =>
                (StatusCodes.Status400BadRequest,
                 exception.Message),

            KeyNotFoundException =>
                (StatusCodes.Status404NotFound,
                 exception.Message),

            UnauthorizedAccessException =>
                (StatusCodes.Status403Forbidden,
                 exception.Message),

            InvalidOperationException =>
                (StatusCodes.Status409Conflict,
                 exception.Message),

            _ =>
                (StatusCodes.Status500InternalServerError,
                 "Ocurrió un error interno en el servidor.")
        };
    }
}