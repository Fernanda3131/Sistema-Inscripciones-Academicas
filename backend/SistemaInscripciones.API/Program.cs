
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

using SistemaInscripciones.API.Data;
using SistemaInscripciones.API.Modules.Usuarios;

// Services
using SistemaInscripciones.API.Modules.Autenticacion.Services;
using SistemaInscripciones.API.Modules.Estudiantes;
using SistemaInscripciones.API.Modules.Estudiantes.Services;
using SistemaInscripciones.API.Modules.Inscripciones.Services;
using SistemaInscripciones.API.Modules.Profesores.Services;
using SistemaInscripciones.API.Modules.Materias.Services;
using SistemaInscripciones.API.Modules.Materias;

var builder = WebApplication.CreateBuilder(args);

// Configuración de logs: ocultar consultas SQL de Entity Framework.
builder.Logging.AddFilter(
    "Microsoft.EntityFrameworkCore.Database.Command",
    LogLevel.Warning
);

// Servicios de la API.
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// Configuración de Swagger y JWT.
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

// Conexión a SQL Server.
var connectionString = builder.Configuration
    .GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException(
        "No se encontró la conexión DefaultConnection."
    );

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(connectionString)
);

// Servicios de autenticación.
builder.Services.AddScoped<
    IPasswordHasher<Usuario>,
    PasswordHasher<Usuario>>();

builder.Services.AddScoped<
    IAutenticacionService,
    AutenticacionService>();

builder.Services.AddScoped<IJwtService, JwtService>();

// Servicio de estudiantes.
builder.Services.AddScoped<
    IEstudianteService,
    EstudianteService>();

// Servicio de inscripciones.
builder.Services.AddScoped<
    IInscripcionService,
    InscripcionService>();

// Servicio de profesores.
builder.Services.AddScoped<
    IProfesorService,
    ProfesorService>();

// Servicio de materias
builder.Services.AddScoped<IMateriaService, MateriaService>();

// Configuración JWT.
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

// Autorización por roles.
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("SoloEstudiantes", policy =>
        policy.RequireRole("Estudiante"));

    options.AddPolicy("SoloProfesores", policy =>
        policy.RequireRole("Profesor"));

    options.AddPolicy("SoloAdministradores", policy =>
        policy.RequireRole("Administrador"));
});

// Configuración CORS para React.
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

// Construcción de la aplicación.
var app = builder.Build();

// Swagger.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// HTTPS está desactivado porque el proyecto usa HTTP local.
// app.UseHttpsRedirection();

// CORS antes de autenticación y autorización.
app.UseCors("FrontendReact");

app.UseAuthentication();

app.UseAuthorization();

// Archivos estáticos.
app.UseStaticFiles();

// Controladores.
app.MapControllers();

// Endpoint temporal para comprobar la conexión.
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
