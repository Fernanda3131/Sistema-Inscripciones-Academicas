# Sistema de Inscripciones

Sistema web para la gestión de estudiantes, profesores, materias e inscripciones académicas. El proyecto se desarrolla como parte de una prueba técnica Full Stack utilizando .NET 10, React y SQL Server.

## Tecnologías

### Backend
- .NET 10
- ASP.NET Core Web API
- Entity Framework Core 10
- SQL Server
- Swagger / OpenAPI
- C#

### Frontend
- React
- JavaScript

### Base de datos
- Microsoft SQL Server
- SQL Server Management Studio (SSMS)

## Arquitectura

El backend utiliza una arquitectura de monolito modular. Los módulos agrupan las funcionalidades relacionadas con cada área del sistema, manteniendo una separación de responsabilidades sin introducir complejidad innecesaria.

Estructura actual del backend:

```text
SistemaInscripciones.API/
│
├── Modules/
│   ├── Autenticacion/
│   │   ├── DTOs/
│   │   │   ├── RegistroEstudianteRequest.cs
│   │   │   ├── LoginRequest.cs
│   │   │   └── RegistroEstudianteResponse.cs
│   │   │
│   │   ├── Services/
│   │   │   ├── IAutenticacionService.cs
│   │   │   └── AutenticacionService.cs
│   │   │
│   │   └── AutenticacionController.cs
│   │
│   ├── Usuarios/
│   ├── Estudiantes/
│   ├── Profesores/
│   ├── Materias/
│   └── Inscripciones/
│
├── Data/
│   ├── Configurations/
│   └── ApplicationDbContext.cs
│
├── Middleware/
├── Shared/
├── Program.cs
└── appsettings.json
```

La estructura se irá ampliando a medida que se implementen los demás módulos.

## Base de datos

Nombre: `SistemaInscripciones`

La base de datos se creó directamente en SQL Server. Entity Framework Core se utiliza para consultar y persistir información mediante entidades y configuraciones, mapeadas a las tablas existentes.

### Tablas

| Tabla | Descripción |
|---|---|
| Roles | Almacena los roles del sistema. |
| Usuarios | Almacena credenciales y datos de acceso. |
| Estudiantes | Contiene la información académica de los estudiantes. |
| Profesores | Contiene la información de los profesores. |
| Materias | Almacena las materias disponibles y su profesor asignado. |
| Inscripciones | Registra las materias inscritas por cada estudiante. |

### Roles iniciales

- Administrador
- Profesor
- Estudiante

Cada usuario tiene un único rol asociado mediante `RolId`.

### Relaciones principales

- Un rol puede estar asociado a varios usuarios.
- Un usuario puede tener un perfil de estudiante.
- Un usuario puede tener un perfil de profesor.
- Un profesor puede impartir varias materias.
- Un estudiante puede tener varias inscripciones.
- Una materia puede estar inscrita por varios estudiantes.

## Reglas de negocio

1. El sistema dispone de 10 materias.
2. Cada materia tiene un valor de 3 créditos.
3. Cada estudiante puede inscribir máximo 3 materias.
4. Un estudiante no puede superar los 9 créditos.
5. Cada profesor imparte 2 materias.
6. Un estudiante no puede inscribir dos materias impartidas por el mismo profesor.
7. Los estudiantes pueden consultar los nombres de sus compañeros en cada materia compartida.
8. La validación de las reglas de inscripción debe realizarse en el backend.

## Funcionalidades y avance

### Implementado

- Creación de la base de datos en SQL Server.
- Creación de las tablas y relaciones.
- Entidades del dominio.
- Configuraciones de Entity Framework Core.
- Configuración de `ApplicationDbContext`.
- Conexión del backend con SQL Server.
- Documentación automática de endpoints mediante Swagger.
- Registro de estudiantes.
- Validación inicial de correo y documento duplicados.
- Hash de contraseñas mediante `PasswordHasher`.
- Creación transaccional del usuario y su perfil de estudiante.
- Prueba exitosa del registro desde Swagger y verificación de los datos en SQL Server.

### En desarrollo

- Manejo diferenciado de errores de registro.
- Inicio de sesión.
- Autenticación mediante JWT.
- Gestión de usuarios y roles.
- Gestión de profesores.
- Gestión de materias.
- Inscripción y cancelación de materias.
- Consulta de compañeros por materia.
- Validaciones completas de las reglas de negocio.

## Endpoint implementado

### Registro de estudiantes

**Método:** `POST`

**Ruta:**

```http
/api/Autenticacion/registro-estudiante
```

**Ejemplo de solicitud:**

```json
{
  "correo": "estudiante1@prueba.com",
  "contrasena": "Prueba123!",
  "documento": "100000001",
  "nombres": "Laura",
  "apellidos": "Martinez"
}
```

**Respuesta esperada:**

Código HTTP: `201 Created`

La respuesta contiene los datos del usuario y del estudiante registrado, junto con el rol asignado.

**Códigos de respuesta contemplados:**

| Código | Descripción |
|---|---|
| 201 | Estudiante registrado correctamente. |
| 400 | Solicitud inválida o datos incompletos. |
| 409 | Correo o documento duplicado. |

## Configuración del entorno

### Requisitos previos

- .NET SDK 10.
- SQL Server.
- SQL Server Management Studio.
- Node.js y npm.
- Visual Studio o Visual Studio Code.
- Git.

### Configurar la conexión a SQL Server

El proyecto utiliza Windows Authentication.

Para configurar la cadena de conexión mediante User Secrets, ejecutar desde la carpeta del proyecto API:

```powershell
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=localhost;Database=SistemaInscripciones;Integrated Security=True;Encrypt=True;TrustServerCertificate=True;"
```

La cadena de conexión se mantiene fuera del repositorio para evitar exponer información sensible.

### Restaurar dependencias

```powershell
dotnet restore
```

### Compilar el backend

```powershell
dotnet build
```

### Ejecutar el backend

```powershell
dotnet run
```

### Acceder a Swagger

Una vez iniciado el proyecto, consultar la dirección local que aparece en la consola y agregar `/swagger`.

Ejemplo:

```text
http://localhost:5143/swagger
```

El puerto puede variar según la configuración de ejecución.

## Seguridad

El proyecto contempla las siguientes medidas:

- Almacenamiento de contraseñas mediante hashes, nunca en texto plano.
- Validación de datos recibidos por la API.
- Restricciones de unicidad en SQL Server.
- Uso de transacciones para operaciones relacionadas.
- Uso de inyección de dependencias.
- Separación entre credenciales y perfiles académicos.
- Configuración de secretos mediante User Secrets.

La autenticación JWT y la autorización por roles están pendientes de implementación.

## Próximas etapas

1. Finalizar el manejo de errores del registro.
2. Implementar el inicio de sesión.
3. Configurar autenticación y autorización JWT.
4. Desarrollar la gestión de profesores.
5. Desarrollar la gestión de materias.
6. Implementar el módulo de inscripciones.
7. Aplicar las restricciones de créditos y profesores.
8. Implementar la consulta de compañeros.
9. Desarrollar la interfaz con React.
10. Agregar pruebas unitarias y de integración.
11. Documentar los endpoints y realizar pruebas completas.

## Estado del proyecto

El proyecto se encuentra en desarrollo. La estructura inicial del backend, la conexión con SQL Server y el registro de estudiantes han sido implementados y probados.

Las funcionalidades restantes se desarrollarán progresivamente, manteniendo la separación de responsabilidades, las reglas de negocio y las buenas prácticas de desarrollo de software.
