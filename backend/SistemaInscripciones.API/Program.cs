using Microsoft.EntityFrameworkCore;
using SistemaInscripciones.API.Data;
using Microsoft.AspNetCore.Identity;
using SistemaInscripciones.API.Modules.Usuarios;
using SistemaInscripciones.API.Modules.Autenticacion.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Conexión a SQL Server
var connectionString = builder.Configuration
    .GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException(
        "No se encontró la conexión DefaultConnection.");

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(connectionString));

builder.Services.AddAuthorization();

builder.Services.AddScoped<
    IPasswordHasher<Usuario>,
    PasswordHasher<Usuario>>();

builder.Services.AddScoped<
    IAutenticacionService,
    AutenticacionService>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseAuthorization();

app.MapControllers();

// Endpoint temporal para comprobar la conexión
app.MapGet("/api/prueba/conexion", async (
    ApplicationDbContext context) =>
{
    var conectado = await context.Database.CanConnectAsync();

    if (!conectado)
    {
        return Results.Problem(
            "No fue posible conectar con SQL Server.");
    }

    var cantidadRoles = await context.Roles.CountAsync();

    return Results.Ok(new
    {
        mensaje = "Conexión exitosa con SQL Server.",
        rolesRegistrados = cantidadRoles
    });
});

app.Run();
