# DOCUMENTACIÓN TÉCNICA
## Sistema de Inscripciones

**Versión:** 1.0  
**Fecha:** 20 de diciembre de 2026  
**Tipo de documento:** Documentación técnica de software

---

# 1. Introducción

El Sistema de Inscripciones es una aplicación web desarrollada para gestionar los procesos académicos relacionados con estudiantes, profesores, materias e inscripciones.

La aplicación permite administrar la información académica desde diferentes perfiles de usuario, aplicando controles de acceso según el rol asignado.

La solución utiliza una arquitectura cliente-servidor, en la que el frontend se comunica con una API REST desarrollada en .NET. La información se almacena en una base de datos SQL Server.

# 2. Arquitectura tecnológica

La aplicación está organizada en tres componentes principales:

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| Frontend | React 19, Vite 8 y JavaScript | Interfaz, navegación, formularios y consumo de API. |
| Backend | ASP.NET Core .NET 10 | Lógica de negocio, validaciones, autenticación y endpoints. |
| Base de datos | SQL Server | Persistencia de usuarios, estudiantes, profesores, materias e inscripciones. |

## 2.1. Arquitectura general

El sistema sigue un modelo de comunicación cliente-servidor:

1. El usuario interactúa con la interfaz desarrollada en React.
2. Los componentes solicitan operaciones a los servicios del frontend.
3. Los servicios utilizan Axios para enviar solicitudes HTTP.
4. El backend recibe las solicitudes mediante los controladores de la API.
5. Los controladores ejecutan las operaciones correspondientes mediante la lógica de negocio y el acceso a datos.
6. El backend consulta o modifica la información almacenada en SQL Server.
7. La API devuelve una respuesta al frontend.
8. React actualiza la interfaz con la información recibida.

## 2.2. Representación del flujo

Usuario → React → Servicios del frontend → Axios → API REST (.NET) → Lógica de negocio → SQL Server.

La respuesta sigue el recorrido inverso hasta actualizar la interfaz.

# 3. Estructura general del proyecto

## 3.1. Frontend

El frontend está organizado por responsabilidades:

- **components:** componentes reutilizables de interfaz.
- **layouts:** estructuras generales de las páginas.
- **pages:** páginas y módulos correspondientes a cada rol.
- **services:** funciones encargadas de consumir los endpoints.
- **context:** administración del estado global de autenticación.
- **styles:** hojas de estilos de la aplicación.
- **test:** pruebas automatizadas del frontend.

### Servicios principales

| Servicio | Responsabilidad |
|---|---|
| api.js | Configuración de Axios y envío de solicitudes HTTP. |
| authService.js | Inicio de sesión y registro de estudiantes. |
| administradorServices.js | Operaciones administrativas sobre estudiantes, profesores y materias. |
| materiaService.js | Consulta de materias. |
| inscripcionService.js | Inscripciones, consultas, compañeros y cancelaciones. |
| perfilService.js | Consulta y actualización del perfil del estudiante. |
| profesorService.js | Consulta de materias, estudiantes inscritos y perfil del profesor. |

## 3.2. Backend

El backend está desarrollado con ASP.NET Core y organiza sus responsabilidades mediante controladores, DTO, servicios y componentes comunes.

Controladores identificados:

- MateriasController.
- InscripcionesController.
- EstudiantesController.
- ProfesoresController.
- AdministracionEstudiantesController.
- AutenticacionController.

También cuenta con componentes comunes para respuestas de la API y manejo global de excepciones.

## 3.3. Base de datos

SQL Server es el motor de persistencia del sistema.

Almacena la información relacionada con:

- Usuarios y credenciales de acceso.
- Estudiantes.
- Profesores.
- Materias.
- Inscripciones.

Las operaciones sobre estos datos son gestionadas desde el backend.

# 4. Flujo general de la aplicación

## 4.1. Inicio de sesión

1. El usuario accede a la página de inicio de sesión.
2. Ingresa su correo electrónico y contraseña.
3. React envía las credenciales al servicio de autenticación.
4. El backend valida las credenciales.
5. Si son correctas, devuelve la información del usuario y un token JWT.
6. El frontend almacena los datos de autenticación en sessionStorage.
7. El sistema identifica el rol y redirige al usuario a su módulo correspondiente.

Los datos de sesión administrados por AuthContext son:

- Token.
- Rol.
- Identificador del usuario.
- Correo electrónico.

## 4.2. Control de acceso

La navegación está protegida mediante rutas privadas y validación del rol.

Los roles implementados son:

| Rol | Acceso |
|---|---|
| Administrador | Gestión administrativa de estudiantes, profesores y materias. |
| Profesor | Consulta de materias asignadas, estudiantes inscritos y edición del perfil propio. |
| Estudiante | Consulta de materias, inscripciones, compañeros, directorio y edición del perfil propio. |

El control de acceso debe aplicarse tanto en el frontend como en el backend. Ocultar una opción de navegación no sustituye la autorización del endpoint.

## 4.3. Flujo del administrador

El administrador puede:

1. Consultar el panel principal.
2. Consultar y administrar estudiantes.
3. Registrar y administrar profesores.
4. Consultar, crear, editar y eliminar materias.
5. Consultar información de los registros disponibles en los módulos administrativos.

La edición de materias, incluida su descripción, es exclusiva del administrador.

## 4.4. Flujo del profesor

El profesor puede:

1. Iniciar sesión.
2. Consultar sus materias asignadas.
3. Consultar la información de una materia.
4. Consultar los estudiantes inscritos en sus materias.
5. Consultar y actualizar su perfil personal.

El profesor no tiene permisos para crear, editar o eliminar materias ni para administrar las inscripciones de los estudiantes.

## 4.5. Flujo del estudiante

El estudiante puede:

1. Registrarse e iniciar sesión.
2. Consultar las materias disponibles.
3. Inscribirse en una materia.
4. Consultar sus inscripciones.
5. Consultar compañeros de una materia.
6. Cancelar una inscripción.
7. Consultar el directorio de estudiantes.
8. Actualizar su perfil personal.

## 4.6. Cierre de sesión

Al cerrar sesión:

1. Se eliminan los datos de autenticación almacenados en sessionStorage.
2. Se limpia el estado global de autenticación.
3. El usuario es redirigido a la pantalla de inicio de sesión.

# 5. Comunicación entre frontend y backend

## 5.1. Configuración de Axios

El frontend utiliza Axios para centralizar las solicitudes HTTP.

La dirección base de la API se obtiene de la variable de entorno:

`VITE_API_URL`

Si no se encuentra configurada, se utiliza la dirección local:

`http://localhost:5143/api`

## 5.2. Interceptor de autenticación

El interceptor de Axios obtiene el token JWT almacenado en sessionStorage y lo agrega a las solicitudes que requieren autenticación mediante el encabezado:

`Authorization: Bearer {token}`

Esto permite que el backend identifique al usuario que realiza cada operación.

## 5.3. Formato de respuesta

El backend utiliza el DTO genérico ApiResponse para estandarizar las respuestas:

```json
{
  "exito": true,
  "mensaje": "Operación realizada correctamente.",
  "datos": {}
}
```

Los campos representan:

| Campo | Descripción |
|---|---|
| exito | Indica si la operación fue exitosa. |
| mensaje | Describe el resultado de la operación. |
| datos | Contiene la información devuelta por el endpoint. |

Algunos endpoints pueden devolver colecciones directamente o tener respuestas con estructuras diferentes. El frontend debe interpretar el formato real de cada operación.

## 5.4. Manejo de errores

El backend cuenta con un middleware global para manejar excepciones.

Se contemplan las siguientes correspondencias:

| Excepción | Código HTTP |
|---|---:|
| ArgumentException | 400 |
| KeyNotFoundException | 404 |
| UnauthorizedAccessException | 403 |
| InvalidOperationException | 409 |
| Otras excepciones | 500 |

Además, los controladores pueden utilizar las validaciones automáticas de ASP.NET Core mediante `[ApiController]`.

# 6. Documentación de endpoints

Los endpoints se agrupan según el módulo funcional al que pertenecen.

La dirección base es:

`http://localhost:5143/api`

Los siguientes endpoints están identificados en los servicios del frontend revisados durante el desarrollo.

## 6.1. Autenticación

| Método | Endpoint | Descripción |
|---|---|---|
| POST | /Autenticacion | Inicio de sesión y validación de credenciales. |
| POST | /Autenticacion/registro-estudiante | Registro de estudiantes. |

**Nota:** Las rutas y los métodos deben contrastarse con los atributos `[HttpPost]` del controlador AutenticacionController antes de considerar esta tabla definitiva.

## 6.2. Materias

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /Materias | Consulta de materias disponibles. |
| GET | /Materias/{materiaId} | Consulta de una materia por identificador. |
| GET | /Materias/mis-materias | Consulta de las materias asignadas al profesor autenticado. |

Las operaciones administrativas de creación, actualización y eliminación de materias se encuentran en el módulo de administración. Sus rutas y verbos HTTP deben documentarse directamente desde MateriasController y administradorServices.js.

## 6.3. Inscripciones

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /Inscripciones/mis-inscripciones | Consulta las inscripciones del estudiante autenticado. |
| POST | /Inscripciones | Registra una inscripción. |
| GET | /Inscripciones/{materiaId}/companeros | Consulta los compañeros inscritos en una materia. |
| DELETE | /Inscripciones/{inscripcionId} | Cancela una inscripción. |
| GET | /Inscripciones/materia/{materiaId}/estudiantes | Consulta los estudiantes inscritos en una materia para el profesor. |

### Ejemplo: crear una inscripción

**Solicitud:**

```http
POST /api/Inscripciones
Authorization: Bearer {token}
Content-Type: application/json
```

**Cuerpo:**

```json
{
  "materiaId": 5
}
```

El identificador corresponde a la materia en la que el estudiante desea inscribirse.

## 6.4. Estudiantes

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /Estudiantes | Consulta el directorio de estudiantes. |
| GET | /Estudiantes/mi-perfil | Consulta el perfil del estudiante autenticado. |
| PUT | /Estudiantes/mi-perfil | Actualiza la información del perfil del estudiante. |

El directorio admite parámetros de consulta:

- `pagina`: número de página.
- `tamanoPagina`: cantidad de registros por página.
- `busqueda`: texto utilizado para filtrar los resultados.

### Ejemplo de consulta

```http
GET /api/Estudiantes?pagina=1&tamanoPagina=10&busqueda=Ana
```

## 6.5. Profesores

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /Profesores/mi-perfil | Consulta el perfil del profesor autenticado. |
| PUT | /Profesores/mi-perfil | Actualiza el perfil del profesor autenticado. |

El servicio del profesor también utiliza los endpoints de materias e inscripciones para consultar las materias asignadas y los estudiantes inscritos.

## 6.6. Administración de estudiantes y profesores

Los servicios administrativos contemplan operaciones para consultar, registrar, actualizar y cambiar el estado de las cuentas.

Los endpoints exactos de estas operaciones deben extraerse de:

- AdministracionEstudiantesController.
- ProfesoresController.
- administradorServices.js.

No se incluyen rutas estimadas para evitar documentar operaciones que puedan no coincidir con la implementación actual.

# 7. Seguridad

El sistema incorpora mecanismos de seguridad para proteger las operaciones y los datos de los usuarios.

## 7.1. Autenticación JWT

El token JWT permite identificar al usuario autenticado y validar su acceso a los recursos protegidos.

## 7.2. Autorización por roles

Los permisos deben comprobarse en los controladores y endpoints del backend.

Los roles determinan las operaciones permitidas para cada tipo de usuario.

## 7.3. Protección de credenciales

Las contraseñas deben gestionarse mediante mecanismos seguros de almacenamiento y validación en el backend.

No deben almacenarse contraseñas en texto plano ni exponerse tokens en registros o mensajes de error.

## 7.4. Manejo de sesión

La sesión del frontend se mantiene mediante sessionStorage y se limpia al cerrar sesión.

# 8. Pruebas de software

El frontend cuenta con una configuración de pruebas automatizadas utilizando:

- Vitest.
- jsdom.
- React Testing Library.
- Jest DOM.
- User Event.
- Mock Service Worker (MSW).

Se han desarrollado pruebas para los servicios de autenticación, materias, inscripciones, perfiles y profesores.

**Estado de pruebas confirmado:** 17 pruebas ejecutadas correctamente en las suites iniciales de ejemplo, autenticación, materias e inscripciones.

Las pruebas adicionales de perfil y profesor deben contabilizarse una vez ejecutadas y verificadas.

Comandos disponibles:

```bash
npm run test
```

Ejecuta las pruebas en modo interactivo.

```bash
npm run test:run
```

Ejecuta las pruebas una sola vez.

```bash
npm run test:coverage
```

Ejecuta el comando configurado para cobertura, siempre que el proveedor de cobertura requerido esté instalado y configurado.

# 9. Consideraciones para mantenimiento

Para conservar la calidad del sistema se deben tener en cuenta las siguientes recomendaciones:

1. Mantener separadas las responsabilidades del frontend y backend.
2. Centralizar las solicitudes HTTP en los servicios correspondientes.
3. Utilizar DTO para transportar información entre las capas.
4. Validar los datos tanto en el frontend como en el backend.
5. Aplicar autorización por roles en los endpoints.
6. Evitar duplicar lógica de negocio.
7. Mantener nombres descriptivos y responsabilidades pequeñas.
8. Ejecutar las pruebas automatizadas después de modificar los servicios.
9. No alterar funcionalidades existentes sin verificar sus dependencias.
10. Mantener actualizada la documentación cuando se agreguen o modifiquen endpoints.

# 10. Información pendiente de completar

Para convertir este documento en una especificación técnica definitiva se deben verificar los siguientes elementos directamente en el código fuente:

- Rutas y verbos HTTP exactos de AutenticacionController.
- Rutas administrativas de estudiantes y profesores.
- Rutas administrativas de creación, actualización y eliminación de materias.
- DTO de solicitud y respuesta de cada endpoint.
- Códigos HTTP reales de éxito y error.
- Reglas de autorización aplicadas a cada operación.
- Relaciones y restricciones de la base de datos.
- Configuración real de CORS y publicación de archivos.
- Diagrama de clases y modelo entidad-relación.

La documentación debe reflejar el comportamiento implementado, no solamente el comportamiento esperado.

---

**Fin del documento.**