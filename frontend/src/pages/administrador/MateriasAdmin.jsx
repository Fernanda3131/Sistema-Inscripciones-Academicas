
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Search,
    BookOpen,
    Eye,
    Pencil,
    Trash2,
    Plus,
    X,
    LoaderCircle,
    CheckCircle,
    AlertCircle
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import administracionService from "../../services/administradorServices";
import "../../styles/materias-admin.css";

const FORMULARIO_INICIAL = {
    nombre: "",
    descripcion: "",
    fotoUrl: "",
    profesorId: ""
};

const TAMANO_MAXIMO_IMAGEN = 5 * 1024 * 1024;

const FORMATOS_IMAGEN_PERMITIDOS = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const API_ORIGIN = (
    import.meta.env.VITE_API_URL || "http://localhost:5143/api"
).replace(/\/api\/?$/, "");

function obtenerMensajeError(error) {
    return (
        error.response?.data?.mensaje ||
        error.response?.data?.message ||
        error.response?.data?.detail ||
        error.response?.data?.title ||
        error.message ||
        "Ocurrió un error inesperado."
    );
}

// Extraer los datos de la respuesta estandarizada de la API.

function extraerDatos(respuesta, mensajePredeterminado) {
    if (
        respuesta === null ||
        respuesta === undefined ||
        typeof respuesta !== "object"
    ) {
        throw new Error(mensajePredeterminado);
    }

    // Algunos endpoints devuelven directamente un arreglo.
    if (Array.isArray(respuesta)) {
        return respuesta;
    }

    // Validar respuestas estandarizadas.
    if (respuesta.exito === false) {
        throw new Error(
            respuesta.mensaje || mensajePredeterminado
        );
    }

    return respuesta.datos;
}

function obtenerUrlImagen(fotoUrl) {
    if (!fotoUrl) {
        return "";
    }

    if (
        fotoUrl.startsWith("http://") ||
        fotoUrl.startsWith("https://")
    ) {
        return fotoUrl;
    }

    return `${API_ORIGIN}${fotoUrl.startsWith("/") ? "" : "/"}${fotoUrl}`;
}

function MateriasAdmin() {
    const [materias, setMaterias] = useState([]);
    const [profesores, setProfesores] = useState([]);
    const [busqueda, setBusqueda] = useState("");

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    const [modal, setModal] = useState(null);
    const [materiaSeleccionada, setMateriaSeleccionada] = useState(null);

    const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
    const [foto, setFoto] = useState(null);
    const [errorFoto, setErrorFoto] = useState("");
    const [vistaPreviaFoto, setVistaPreviaFoto] = useState("");

    const [guardando, setGuardando] = useState(false);
    const [eliminando, setEliminando] = useState(false);

    const [resultado, setResultado] = useState(null);

    // Generar y liberar la vista previa de la imagen seleccionada.

    useEffect(() => {
        if (!foto) {
            setVistaPreviaFoto("");
            return;
        }

        const urlTemporal = URL.createObjectURL(foto);

        setVistaPreviaFoto(urlTemporal);

        return () => {
            URL.revokeObjectURL(urlTemporal);
        };
    }, [foto]);

    // Cargar materias y profesores.

    const cargarDatos = useCallback(async () => {
        setCargando(true);
        setError("");

        try {
            const [materiasRespuesta, profesoresRespuesta] =
                await Promise.all([
                    administracionService.obtenerMaterias(),
                    administracionService.obtenerProfesores()
                ]);

            const materiasDatos = extraerDatos(
                materiasRespuesta,
                "No se pudieron obtener las materias."
            );

            const profesoresDatos = extraerDatos(
                profesoresRespuesta,
                "No se pudieron obtener los profesores."
            );

            if (!Array.isArray(materiasDatos)) {
                throw new Error(
                    "La respuesta de materias no tiene un formato válido."
                );
            }

            if (!Array.isArray(profesoresDatos)) {
                throw new Error(
                    "La respuesta de profesores no tiene un formato válido."
                );
            }

            setMaterias(materiasDatos);
            setProfesores(profesoresDatos);
        } catch (error) {
            setError(obtenerMensajeError(error));
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        cargarDatos();
    }, [cargarDatos]);

    // Búsqueda de materias.

    const materiasFiltradas = useMemo(() => {
        const termino = busqueda.trim().toLowerCase();

        if (!termino) {
            return materias;
        }

        return materias.filter((materia) => {
            const nombreProfesor =
                `${materia.nombreProfesor || ""} ${materia.apellidosProfesor || ""}`;

            return [
                materia.nombre,
                materia.descripcion,
                nombreProfesor
            ].some((dato) =>
                String(dato || "").toLowerCase().includes(termino)
            );
        });
    }, [materias, busqueda]);

    // Contar materias asignadas a cada profesor.

    const cantidadMateriasPorProfesor = useMemo(() => {
        return materias.reduce((conteo, materia) => {
            const profesorId = String(materia.profesorId);

            conteo[profesorId] =
                (conteo[profesorId] || 0) + 1;

            return conteo;
        }, {});
    }, [materias]);

    // Obtener profesores disponibles.

    const profesoresDisponibles = useMemo(() => {
        return profesores.filter((profesor) => {
            const profesorId = String(profesor.profesorId);

            const cantidad =
                cantidadMateriasPorProfesor[profesorId] || 0;

            const esProfesorActual =
                modal === "editar" &&
                String(materiaSeleccionada?.profesorId) === profesorId;

            return (
                esProfesorActual ||
                (profesor.activo && cantidad < 2)
            );
        });
    }, [
        profesores,
        cantidadMateriasPorProfesor,
        modal,
        materiaSeleccionada
    ]);

    // Control de modales.

    const cerrarModal = () => {
        if (guardando || eliminando) {
            return;
        }

        setModal(null);
        setMateriaSeleccionada(null);
        setFormulario(FORMULARIO_INICIAL);
        setFoto(null);
        setErrorFoto("");
    };

    const abrirCrear = () => {
        setMateriaSeleccionada(null);
        setFormulario(FORMULARIO_INICIAL);
        setFoto(null);
        setErrorFoto("");
        setModal("crear");
    };

    const abrirEditar = (materia) => {
        setMateriaSeleccionada(materia);

        setFormulario({
            nombre: materia.nombre || "",
            descripcion: materia.descripcion || "",
            fotoUrl: materia.fotoUrl || "",
            profesorId: String(materia.profesorId || "")
        });

        setFoto(null);
        setErrorFoto("");
        setModal("editar");
    };

    // Consultar detalle de una materia.

    const consultarDetalle = async (materia) => {
        setMateriaSeleccionada(materia);
        setModal("cargandoDetalle");

        try {
            const respuesta =
                await administracionService.obtenerDetalleMateria(
                    materia.materiaId
                );

            const detalle = extraerDatos(
                respuesta,
                "No se pudo consultar la información de la materia."
            );

            if (!detalle || typeof detalle !== "object") {
                throw new Error(
                    "El detalle de la materia no tiene un formato válido."
                );
            }

            setMateriaSeleccionada(detalle);
            setModal("detalle");
        } catch (error) {
            setResultado({
                tipo: "error",
                titulo: "No se pudo consultar la materia",
                mensaje: obtenerMensajeError(error)
            });

            setModal("resultado");
        }
    };

    // Manejar cambios del formulario.

    const manejarCambio = (event) => {
        const { name, value } = event.target;

        setFormulario((anterior) => ({
            ...anterior,
            [name]: value
        }));
    };

    // Validar y seleccionar una fotografía.

    const manejarCambioFoto = (event) => {
        const archivo = event.target.files?.[0];

        setErrorFoto("");

        if (!archivo) {
            setFoto(null);
            return;
        }

        if (!FORMATOS_IMAGEN_PERMITIDOS.includes(archivo.type)) {
            setFoto(null);
            setErrorFoto("Selecciona una imagen JPG, PNG o WEBP.");
            event.target.value = "";
            return;
        }

        if (archivo.size > TAMANO_MAXIMO_IMAGEN) {
            setFoto(null);
            setErrorFoto("La imagen no puede superar los 5 MB.");
            event.target.value = "";
            return;
        }

        setFoto(archivo);
    };

    // Crear o actualizar materia.

    const guardarMateria = async (event) => {
        event.preventDefault();

        if (guardando || errorFoto) {
            return;
        }

        const esCreacion = modal === "crear";

        const nombre = formulario.nombre.trim();
        const descripcion = formulario.descripcion.trim();
        const profesorId = Number(formulario.profesorId);

        if (!nombre || !descripcion) {
            setResultado({
                tipo: "error",
                titulo: "Datos incompletos",
                mensaje: "El nombre y la descripción son obligatorios."
            });

            setModal("resultado");
            return;
        }

        if (!Number.isInteger(profesorId) || profesorId <= 0) {
            setResultado({
                tipo: "error",
                titulo: "Profesor no válido",
                mensaje: "Selecciona un profesor válido para la materia."
            });

            setModal("resultado");
            return;
        }

        const datos = {
            nombre,
            descripcion,
            profesorId,
            foto
        };

        setGuardando(true);

        try {
            let respuesta;

            if (esCreacion) {
                respuesta =
                    await administracionService.crearMateria(datos);
            } else {
                respuesta =
                    await administracionService.actualizarMateria(
                        materiaSeleccionada.materiaId,
                        datos
                    );
            }

            extraerDatos(
                respuesta,
                esCreacion
                    ? "No se pudo registrar la materia."
                    : "No se pudieron actualizar los datos de la materia."
            );

            setFormulario(FORMULARIO_INICIAL);
            setMateriaSeleccionada(null);
            setFoto(null);
            setErrorFoto("");

            setResultado({
                tipo: "success",
                titulo: esCreacion
                    ? "Materia creada correctamente"
                    : "Materia actualizada correctamente",
                mensaje: esCreacion
                    ? "La materia fue registrada y asignada al profesor."
                    : "Los datos de la materia fueron actualizados."
            });

            setModal("resultado");

            await cargarDatos();
        } catch (error) {
            setResultado({
                tipo: "error",
                titulo: esCreacion
                    ? "No se pudo crear la materia"
                    : "No se pudo actualizar la materia",
                mensaje: obtenerMensajeError(error)
            });

            setModal("resultado");
        } finally {
            setGuardando(false);
        }
    };

    // Confirmar eliminación.

    const confirmarEliminacion = (materia) => {
        setMateriaSeleccionada(materia);
        setModal("confirmarEliminar");
    };

    // Eliminar materia.

    const ejecutarEliminacion = async () => {
        if (!materiaSeleccionada || eliminando) {
            return;
        }

        setEliminando(true);

        try {
            const respuesta =
                await administracionService.eliminarMateria(
                    materiaSeleccionada.materiaId
                );

            extraerDatos(
                respuesta,
                "No se pudo eliminar la materia."
            );

            setMaterias((anteriores) =>
                anteriores.filter(
                    (materia) =>
                        materia.materiaId !==
                        materiaSeleccionada.materiaId
                )
            );

            setResultado({
                tipo: "success",
                titulo: "Materia eliminada",
                mensaje:
                    respuesta.mensaje ||
                    "La materia fue eliminada correctamente."
            });

            setModal("resultado");
        } catch (error) {
            setResultado({
                tipo: "error",
                titulo: "No se pudo eliminar la materia",
                mensaje: obtenerMensajeError(error)
            });

            setModal("resultado");
        } finally {
            setEliminando(false);
        }
    };

    // Cerrar modal de resultado.

    const cerrarResultado = () => {
        setModal(null);
        setMateriaSeleccionada(null);
        setResultado(null);
        setFormulario(FORMULARIO_INICIAL);
        setFoto(null);
        setErrorFoto("");
    };

    const imagenFormulario =
        vistaPreviaFoto ||
        (modal === "editar"
            ? obtenerUrlImagen(formulario.fotoUrl)
            : "");

    return (
        <DashboardLayout>
            <section className="materias-admin">

                {/* Encabezado */}

                <header className="materias-admin-header">
                    <div>
                        <span className="materias-admin-eyebrow">
                            ADMINISTRACIÓN
                        </span>

                        <h1>Gestión de materias</h1>

                        <p>
                            Consulta, registra y administra las materias
                            académicas del sistema.
                        </p>
                    </div>

                    <div className="materias-admin-total">
                        <BookOpen size={25} />

                        <div>
                            <strong>{materias.length}</strong>
                            <span>Materias registradas</span>
                        </div>
                    </div>
                </header>

                {/* Panel de materias */}

                <div className="materias-admin-panel">

                    <div className="materias-admin-toolbar">
                        <div>
                            <h2>Materias registradas</h2>
                            <p>
                                Administra las materias y sus profesores.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="materias-admin-create-button"
                            onClick={abrirCrear}
                        >
                            <Plus size={18} />
                            Nueva materia
                        </button>
                    </div>

                    {/* Búsqueda */}

                    <div className="materias-admin-search">
                        <Search size={18} />

                        <input
                            type="search"
                            placeholder="Buscar por materia o profesor..."
                            value={busqueda}
                            onChange={(event) =>
                                setBusqueda(event.target.value)
                            }
                        />
                    </div>

                    {error && (
                        <div className="materias-admin-message error">
                            {error}

                            <button
                                type="button"
                                onClick={cargarDatos}
                            >
                                Reintentar
                            </button>
                        </div>
                    )}

                    {/* Tabla */}

                    <div className="materias-admin-table-container">
                        <table className="materias-admin-table">
                            <thead>
                                <tr>
                                    <th>Materia</th>
                                    <th>Profesor asignado</th>
                                    <th>Créditos</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {cargando ? (
                                    <tr>
                                        <td
                                            colSpan="4"
                                            className="materias-table-feedback"
                                        >
                                            <LoaderCircle
                                                size={18}
                                                className="materias-loading-icon"
                                            />
                                            Cargando materias...
                                        </td>
                                    </tr>
                                ) : materiasFiltradas.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="4"
                                            className="materias-table-feedback"
                                        >
                                            {busqueda
                                                ? "No se encontraron materias."
                                                : "No hay materias registradas."}
                                        </td>
                                    </tr>
                                ) : (
                                    materiasFiltradas.map((materia) => (
                                        <tr key={materia.materiaId}>
                                            <td>
                                                <div className="materia-name">
                                                    <div className="materia-avatar">
                                                        <BookOpen size={19} />
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {materia.nombre}
                                                        </strong>

                                                        <span>
                                                            {materia.descripcion}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                {materia.nombreProfesor}{" "}
                                                {materia.apellidosProfesor}
                                            </td>

                                            <td>
                                                <span className="materia-creditos">
                                                    {materia.creditos}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="materia-actions">
                                                    <button
                                                        type="button"
                                                        className="materia-action view"
                                                        title="Ver detalle"
                                                        aria-label="Ver detalle"
                                                        onClick={() =>
                                                            consultarDetalle(materia)
                                                        }
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="materia-action edit"
                                                        title="Editar materia"
                                                        aria-label="Editar materia"
                                                        onClick={() =>
                                                            abrirEditar(materia)
                                                        }
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="materia-action delete"
                                                        title="Eliminar materia"
                                                        aria-label="Eliminar materia"
                                                        onClick={() =>
                                                            confirmarEliminacion(materia)
                                                        }
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <p className="materias-admin-results">
                        Mostrando {materiasFiltradas.length} de{" "}
                        {materias.length} materias.
                    </p>
                </div>
            </section>

            {/* Modal de creación y edición */}

            {(modal === "crear" || modal === "editar") && (
                <div className="materia-modal-overlay">
                    <div className="materia-modal materia-form-modal">

                        <div className="materia-modal-header">
                            <div>
                                <h2>
                                    {modal === "crear"
                                        ? "Registrar materia"
                                        : "Editar materia"}
                                </h2>

                                <p>
                                    Completa la información académica.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={cerrarModal}
                                disabled={guardando}
                                aria-label="Cerrar modal"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <form
                            className="materia-form"
                            onSubmit={guardarMateria}
                        >
                            <div className="materia-form-field">
                                <label htmlFor="nombre">
                                    Nombre de la materia
                                </label>

                                <input
                                    id="nombre"
                                    name="nombre"
                                    type="text"
                                    value={formulario.nombre}
                                    onChange={manejarCambio}
                                    maxLength={150}
                                    required
                                    disabled={guardando}
                                />
                            </div>

                            <div className="materia-form-field">
                                <label htmlFor="descripcion">
                                    Descripción
                                </label>

                                <textarea
                                    id="descripcion"
                                    name="descripcion"
                                    value={formulario.descripcion}
                                    onChange={manejarCambio}
                                    maxLength={1000}
                                    rows={4}
                                    required
                                    disabled={guardando}
                                />
                            </div>

                            {/* Selección de fotografía */}

                            <div className="materia-form-field">
                                <label htmlFor="foto">
                                    Fotografía de la materia
                                </label>

                                <input
                                    id="foto"
                                    name="foto"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={manejarCambioFoto}
                                    disabled={guardando}
                                />

                                <small>
                                    Formatos permitidos: JPG, PNG y WEBP.
                                    Tamaño máximo: 5 MB.
                                    {modal === "editar" &&
                                        " Si no seleccionas otra imagen, se conservará la actual."}
                                </small>

                                {errorFoto && (
                                    <small className="materia-form-warning">
                                        {errorFoto}
                                    </small>
                                )}

                                {imagenFormulario && (
                                    <div className="materia-form-image-preview">
                                        <img
                                            src={imagenFormulario}
                                            alt="Vista previa de la fotografía"
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="materia-form-field">
                                <label htmlFor="profesorId">
                                    Profesor asignado
                                </label>

                                <select
                                    id="profesorId"
                                    name="profesorId"
                                    value={formulario.profesorId}
                                    onChange={manejarCambio}
                                    required
                                    disabled={guardando}
                                >
                                    <option value="">
                                        Selecciona un profesor
                                    </option>

                                    {profesoresDisponibles.map((profesor) => {
                                        const cantidad =
                                            cantidadMateriasPorProfesor[
                                                String(profesor.profesorId)
                                            ] || 0;

                                        const esActual =
                                            String(materiaSeleccionada?.profesorId) ===
                                            String(profesor.profesorId);

                                        return (
                                            <option
                                                key={profesor.profesorId}
                                                value={profesor.profesorId}
                                            >
                                                {profesor.nombres}{" "}
                                                {profesor.apellidos}
                                                {" — "}
                                                {cantidad}/2 materias
                                                {!profesor.activo
                                                    ? " (Inactivo)"
                                                    : ""}
                                                {esActual && !profesor.activo
                                                    ? " — Selección actual"
                                                    : ""}
                                            </option>
                                        );
                                    })}
                                </select>

                                <small>
                                    Solo se pueden asignar profesores activos
                                    con menos de dos materias.
                                </small>

                                {modal === "editar" &&
                                    profesores.find(
                                        (profesor) =>
                                            String(profesor.profesorId) ===
                                            String(materiaSeleccionada?.profesorId)
                                    )?.activo === false && (
                                        <small className="materia-form-warning">
                                            El profesor actualmente asignado
                                            está inactivo. El backend no permite
                                            guardar cambios mientras siga
                                            inactivo; selecciona otro profesor
                                            activo.
                                        </small>
                                    )}
                            </div>

                            <div className="materia-form-field">
                                <label htmlFor="creditos">
                                    Créditos académicos
                                </label>

                                <input
                                    id="creditos"
                                    type="text"
                                    value="3 créditos"
                                    disabled
                                />

                                <small>
                                    Los créditos son establecidos por el sistema.
                                </small>
                            </div>

                            <div className="materia-form-actions">
                                <button
                                    type="button"
                                    className="materia-form-cancel"
                                    onClick={cerrarModal}
                                    disabled={guardando}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="materia-form-submit"
                                    disabled={guardando || Boolean(errorFoto)}
                                >
                                    {guardando
                                        ? "Guardando..."
                                        : modal === "crear"
                                            ? "Registrar materia"
                                            : "Guardar cambios"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal de carga de detalle */}

            {modal === "cargandoDetalle" && (
                <div className="materia-modal-overlay">
                    <div className="materia-modal-loading">
                        <LoaderCircle
                            size={24}
                            className="materias-loading-icon"
                        />
                        Consultando información de la materia...
                    </div>
                </div>
            )}

            {/* Modal de detalle */}

            {modal === "detalle" && materiaSeleccionada && (
                <div className="materia-modal-overlay">
                    <div className="materia-modal">

                        <div className="materia-modal-header">
                            <div>
                                <h2>Detalle de la materia</h2>
                                <p>Información académica registrada.</p>
                            </div>

                            <button
                                type="button"
                                onClick={cerrarModal}
                                aria-label="Cerrar modal"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="materia-modal-content">
                            {materiaSeleccionada.fotoUrl ? (
                                <img
                                    src={obtenerUrlImagen(materiaSeleccionada.fotoUrl)}
                                    alt={materiaSeleccionada.nombre}
                                    className="materia-detail-image"
                                />
                            ) : (
                                <div className="materia-detail-icon">
                                    <BookOpen size={30} />
                                </div>
                            )}

                            <h3>{materiaSeleccionada.nombre}</h3>

                            <div className="materia-detail-grid">
                                <div>
                                    <span>Profesor asignado</span>
                                    <strong>
                                        {materiaSeleccionada.nombreProfesor}{" "}
                                        {materiaSeleccionada.apellidosProfesor}
                                    </strong>
                                </div>

                                <div>
                                    <span>Créditos</span>
                                    <strong>
                                        {materiaSeleccionada.creditos}
                                    </strong>
                                </div>

                                <div className="materia-detail-description">
                                    <span>Descripción</span>
                                    <p>
                                        {materiaSeleccionada.descripcion ||
                                            "Sin descripción registrada."}
                                    </p>
                                </div>
                            </div>

                            <div className="materia-detail-actions">
                                <button
                                    type="button"
                                    className="materia-form-cancel"
                                    onClick={cerrarModal}
                                >
                                    Cerrar
                                </button>

                                <button
                                    type="button"
                                    className="materia-form-submit"
                                    onClick={() =>
                                        abrirEditar(materiaSeleccionada)
                                    }
                                >
                                    <Pencil size={16} />
                                    Editar materia
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de confirmación de eliminación */}

            {modal === "confirmarEliminar" && materiaSeleccionada && (
                <div className="materia-confirm-overlay">
                    <div className="materia-confirm-modal">
                        <div className="materia-confirm-icon">
                            <Trash2 size={27} />
                        </div>

                        <h2>¿Eliminar materia?</h2>

                        <p>
                            ¿Estás segura de que deseas eliminar la materia{" "}
                            <strong>{materiaSeleccionada.nombre}</strong>?
                        </p>

                        <p className="materia-confirm-warning">
                            Si tiene inscripciones asociadas, el sistema
                            impedirá su eliminación.
                        </p>

                        <div className="materia-confirm-actions">
                            <button
                                type="button"
                                className="materia-confirm-cancel"
                                onClick={cerrarModal}
                                disabled={eliminando}
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                className="materia-confirm-danger"
                                onClick={ejecutarEliminacion}
                                disabled={eliminando}
                            >
                                {eliminando
                                    ? "Eliminando..."
                                    : "Sí, eliminar"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de resultado */}

            {modal === "resultado" && resultado && (
                <div className="materia-confirm-overlay">
                    <div className="materia-confirm-modal">
                        <div
                            className={`materia-confirm-icon ${resultado.tipo}`}
                        >
                            {resultado.tipo === "success"
                                ? <CheckCircle size={27} />
                                : <AlertCircle size={27} />}
                        </div>

                        <h2>{resultado.titulo}</h2>
                        <p>{resultado.mensaje}</p>

                        <div className="materia-confirm-actions">
                            <button
                                type="button"
                                className="materia-confirm-primary"
                                onClick={cerrarResultado}
                            >
                                Aceptar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}

export default MateriasAdmin;
