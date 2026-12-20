
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using SistemaInscripciones.API.Common.Middleware;

using SistemaInscripciones.API.Data;
using SistemaInscripciones.API.Modules.Usuarios;
using SistemaInscripciones.API.Modules.Autenticacion.Services;
using SistemaInscripciones.API.Modules.Estudiantes;
using SistemaInscripciones.API.Modules.Estudiantes.Services;
using SistemaInscripciones.API.Modules.Inscripciones.Services;
using SistemaInscripciones.API.Modules.Profesores.Services;
using SistemaInscripciones.API.Modules.Materias;
using SistemaInscripciones.API.Modules.Materias.Services;

var builder = WebApplication.CreateBuilder(args);

// =====================================================
// CONFIGURACIÓN GENERAL
// =====================================================

builder.Logging.AddFilter(
    "Microsoft.EntityFrameworkCore.Database.Command",
    LogLevel.Warning
);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// SWAGGER

builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition("Bearer",
        new Microsoft.OpenApi.OpenApiSecurityScheme
        {
            Name = "Authorization",
            Type = Microsoft.OpenApi.SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            In = Microsoft.OpenApi.ParameterLocation.Header,
            Description = "Introduce tu token JWT."
        });

    options.AddSecurityRequirement(document =>
        new Microsoft.OpenApi.OpenApiSecurityRequirement
        {
            [new Microsoft.OpenApi.OpenApiSecuritySchemeReference(
                "Bearer", document)] = new List<string>()
        });
});

// BASE DE DATOS - SQL SERVER

var connectionString = builder.Configuration
    .GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException(
        "No se encontró la conexión DefaultConnection."
    );

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(connectionString)
);

// INYECCIÓN DE DEPENDENCIAS

// Autenticación
builder.Services.AddScoped<
    IPasswordHasher<Usuario>,
    PasswordHasher<Usuario>>();

builder.Services.AddScoped<
    IAutenticacionService,
    AutenticacionService>();

builder.Services.AddScoped<IJwtService, JwtService>();

// Estudiantes
builder.Services.AddScoped<IEstudianteService, EstudianteService>();

builder.Services.AddScoped<
    IAdministracionEstudiantesService,
    AdministracionEstudiantesService>();

// Inscripciones
builder.Services.AddScoped<
    IInscripcionService,
    InscripcionService>();

// Profesores
builder.Services.AddScoped<
    IProfesorService,
    ProfesorService>();

// Materias
builder.Services.AddScoped<
    IMateriaService,
    MateriaService>();

// AUTENTICACIÓN JWT

var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException(
        "No se encontró la clave JWT.");

var jwtIssuer = builder.Configuration["Jwt:Issuer"]
    ?? throw new InvalidOperationException(
        "No se encontró el emisor JWT.");

var jwtAudience = builder.Configuration["Jwt:Audience"]
    ?? throw new InvalidOperationException(
        "No se encontró la audiencia JWT.");

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme =
        JwtBearerDefaults.AuthenticationScheme;

    options.DefaultChallengeScheme =
        JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidIssuer = jwtIssuer,

        ValidateAudience = true,
        ValidAudience = jwtAudience,

        ValidateLifetime = true,

        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(
            Convert.FromBase64String(jwtKey)
        ),

        ClockSkew = TimeSpan.FromSeconds(30)
    };
});

// AUTORIZACIÓN POR ROLES

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("SoloEstudiantes", policy =>
        policy.RequireRole("Estudiante"));

    options.AddPolicy("SoloProfesores", policy =>
        policy.RequireRole("Profesor"));

    options.AddPolicy("SoloAdministradores", policy =>
        policy.RequireRole("Administrador"));
});

// CORS - FRONTEND REACT

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendReact", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173")
            .AllowAnyMethod()
            .AllowAnyHeader();
    });
});

// CONSTRUCCIÓN DE LA APLICACIÓN
var app = builder.Build();

// SWAGGER

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// MIDDLEWARE

app.UseMiddleware<GlobalExceptionMiddleware>();
app.UseMiddleware<RequestLoggingMiddleware>();

app.UseCors("FrontendReact");

// Publicación de archivos de wwwroot.
app.UseStaticFiles();

// Autenticación y autorización.
app.UseAuthentication();
app.UseAuthorization();

// CONTROLADORES

app.MapControllers();


// ENDPOINT TEMPORAL - CONEXIÓN SQL SERVER

app.MapGet("/api/prueba/conexion", async (
    ApplicationDbContext context) =>
{
    var conectado = await context.Database.CanConnectAsync();

    if (!conectado)
    {
        return Results.Problem(
            "No fue posible conectar con SQL Server."
        );
    }

    var cantidadRoles = await context.Roles.CountAsync();

    return Results.Ok(new
    {
        mensaje = "Conexión exitosa con SQL Server.",
        rolesRegistrados = cantidadRoles
    });
})
.RequireAuthorization();

app.Run();
