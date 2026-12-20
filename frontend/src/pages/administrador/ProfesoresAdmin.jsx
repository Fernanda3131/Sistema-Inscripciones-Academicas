
import { useEffect, useMemo, useState } from "react";
import {
    Search,
    Users,
    Eye,
    Pencil,
    UserCheck,
    UserX,
    Plus,
    X,
    LoaderCircle,
    CheckCircle,
    AlertCircle
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import profesorService from "../../services/administradorServices";
import "../../styles/profesores-admin.css";

const FORMULARIO_INICIAL = {
    documento: "",
    nombres: "",
    apellidos: "",
    correo: "",
    contrasena: "",
    descripcionPerfil: ""
};

function obtenerMensajeError(error) {
    return (
        error.response?.data?.message ||
        error.response?.data?.detail ||
        error.response?.data?.title ||
        error.message ||
        "Ocurrió un error inesperado."
    );
}

function obtenerIniciales(nombres = "", apellidos = "") {
    return `${nombres.trim().charAt(0)}${apellidos.trim().charAt(0)}`
        .toUpperCase();
}

function ProfesoresAdmin() {
    const [profesores, setProfesores] = useState([]);
    const [busqueda, setBusqueda] = useState("");

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    const [modal, setModal] = useState(null);
    const [profesorSeleccionado, setProfesorSeleccionado] = useState(null);

    const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
    const [guardando, setGuardando] = useState(false);
    const [cambiandoEstado, setCambiandoEstado] = useState(false);

    const [resultado, setResultado] = useState(null);

    // ========================================
    // CARGAR PROFESORES
    // ========================================

    const cargarProfesores = async () => {
        setCargando(true);
        setError("");

        try {
            const respuesta = await profesorService.obtenerProfesores();

            setProfesores(Array.isArray(respuesta) ? respuesta : []);
        } catch (error) {
            setError(obtenerMensajeError(error));
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarProfesores();
    }, []);

    // ========================================
    // BÚSQUEDA LOCAL
    // ========================================

    const profesoresFiltrados = useMemo(() => {
        const termino = busqueda.trim().toLowerCase();

        if (!termino) {
            return profesores;
        }

        return profesores.filter((profesor) => {
            const nombreCompleto =
                `${profesor.nombres} ${profesor.apellidos}`;

            return [
                profesor.documento,
                profesor.nombres,
                profesor.apellidos,
                nombreCompleto,
                profesor.correo
            ].some((dato) =>
                String(dato || "").toLowerCase().includes(termino)
            );
        });
    }, [profesores, busqueda]);

    const totalProfesores = profesores.length;

    // ========================================
    // MANEJO DE MODALES
    // ========================================

    const cerrarModal = () => {
        if (guardando || cambiandoEstado) {
            return;
        }

        setModal(null);
        setProfesorSeleccionado(null);
        setFormulario(FORMULARIO_INICIAL);
    };

    const abrirCrear = () => {
        setProfesorSeleccionado(null);
        setFormulario(FORMULARIO_INICIAL);
        setModal("crear");
    };

    const abrirEditar = (profesor) => {
        setProfesorSeleccionado(profesor);

        setFormulario({
            documento: profesor.documento || "",
            nombres: profesor.nombres || "",
            apellidos: profesor.apellidos || "",
            correo: profesor.correo || "",
            contrasena: "",
            descripcionPerfil: profesor.descripcionPerfil || ""
        });

        setModal("editar");
    };

    // ========================================
    // CONSULTAR DETALLE
    // ========================================

    const consultarDetalle = async (profesor) => {
        setProfesorSeleccionado(profesor);
        setModal("cargandoDetalle");

        try {
            const detalle =
                await profesorService.obtenerDetalleProfesor(
                    profesor.profesorId
                );

            setProfesorSeleccionado(detalle);
            setModal("detalle");
        } catch (error) {
            setResultado({
                tipo: "error",
                titulo: "No se pudo consultar el profesor",
                mensaje: obtenerMensajeError(error)
            });

            setModal("resultado");
        }
    };

    // ========================================
    // MANEJO DEL FORMULARIO
    // ========================================

    const manejarCambio = (event) => {
        const { name, value } = event.target;

        setFormulario((anterior) => ({
            ...anterior,
            [name]: value
        }));
    };

    const guardarProfesor = async (event) => {
        event.preventDefault();

        if (guardando) {
            return;
        }

        setGuardando(true);

        try {
            const datos = {
                documento: formulario.documento.trim(),
                nombres: formulario.nombres.trim(),
                apellidos: formulario.apellidos.trim(),
                correo: formulario.correo.trim(),
                descripcionPerfil:
                    formulario.descripcionPerfil.trim() || null
            };

            if (modal === "crear") {
                await profesorService.crearProfesor({
                    ...datos,
                    contrasena: formulario.contrasena
                });
            } else {
                await profesorService.actualizarProfesor(
                    profesorSeleccionado.profesorId,
                    datos
                );
            }

            setModal("resultado");

            setResultado({
                tipo: "success",
                titulo: modal === "crear"
                    ? "Profesor creado correctamente"
                    : "Profesor actualizado correctamente",
                mensaje: modal === "crear"
                    ? "El profesor fue registrado y su cuenta quedó activa."
                    : "Los datos del profesor fueron actualizados."
            });

            setProfesorSeleccionado(null);
            setFormulario(FORMULARIO_INICIAL);

            await cargarProfesores();
        } catch (error) {
            setResultado({
                tipo: "error",
                titulo: modal === "crear"
                    ? "No se pudo crear el profesor"
                    : "No se pudo actualizar el profesor",
                mensaje: obtenerMensajeError(error)
            });

            setModal("resultado");
        } finally {
            setGuardando(false);
        }
    };

    // ========================================
    // CAMBIAR ESTADO
    // ========================================

    const confirmarCambioEstado = (profesor) => {
        setProfesorSeleccionado(profesor);
        setModal("confirmarEstado");
    };

    const ejecutarCambioEstado = async () => {
        if (!profesorSeleccionado || cambiandoEstado) {
            return;
        }

        const nuevoEstado = !profesorSeleccionado.activo;

        setCambiandoEstado(true);

        try {
            await profesorService.cambiarEstadoProfesor(
                profesorSeleccionado.profesorId,
                nuevoEstado
            );

            setProfesores((anteriores) =>
                anteriores.map((profesor) =>
                    profesor.profesorId ===
                    profesorSeleccionado.profesorId
                        ? { ...profesor, activo: nuevoEstado }
                        : profesor
                )
            );

            setProfesorSeleccionado((anterior) => ({
                ...anterior,
                activo: nuevoEstado
            }));

            setResultado({
                tipo: "success",
                titulo: nuevoEstado
                    ? "Cuenta activada"
                    : "Cuenta desactivada",
                mensaje: nuevoEstado
                    ? "El profesor ahora tiene su cuenta activa."
                    : "El profesor ya no podrá acceder con su cuenta."
            });

            setModal("resultado");
        } catch (error) {
            setResultado({
                tipo: "error",
                titulo: "No se pudo cambiar el estado",
                mensaje: obtenerMensajeError(error)
            });

            setModal("resultado");
        } finally {
            setCambiandoEstado(false);
        }
    };

    // ========================================
    // CERRAR RESULTADO
    // ========================================

    const cerrarResultado = () => {
        setModal(null);
        setProfesorSeleccionado(null);
        setResultado(null);
        setFormulario(FORMULARIO_INICIAL);
    };

    // ========================================
    // RENDERIZADO
    // ========================================

    return (
        <DashboardLayout>
            <section className="profesores-admin">

                {/* ENCABEZADO */}

                <header className="profesores-admin-header">
                    <div>
                        <span className="profesores-admin-eyebrow">
                            ADMINISTRACIÓN
                        </span>

                        <h1>Gestión de profesores</h1>

                        <p>
                            Consulta, registra y administra las cuentas
                            de los profesores del sistema.
                        </p>
                    </div>

                    <div className="profesores-admin-total">
                        <Users size={25} />

                        <div>
                            <strong>{totalProfesores}</strong>
                            <span>Profesores registrados</span>
                        </div>
                    </div>
                </header>

                {/* PANEL PRINCIPAL */}

                <div className="profesores-admin-panel">

                    <div className="profesores-admin-toolbar">
                        <div>
                            <h2>Profesores registrados</h2>

                            <p>
                                Consulta y administra los profesores.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="profesores-admin-create-button"
                            onClick={abrirCrear}
                        >
                            <Plus size={18} />
                            Nuevo profesor
                        </button>
                    </div>

                    {/* BÚSQUEDA */}

                    <div className="profesores-admin-search">
                        <Search size={18} />

                        <input
                            type="search"
                            placeholder="Buscar por nombre, documento o correo..."
                            value={busqueda}
                            onChange={(event) =>
                                setBusqueda(event.target.value)
                            }
                        />
                    </div>

                    {error && (
                        <div className="profesores-admin-message error">
                            {error}

                            <button
                                type="button"
                                onClick={cargarProfesores}
                            >
                                Reintentar
                            </button>
                        </div>
                    )}

                    {/* TABLA */}

                    <div className="profesores-admin-table-container">
                        <table className="profesores-admin-table">
                            <thead>
                                <tr>
                                    <th>Profesor</th>
                                    <th>Documento</th>
                                    <th>Correo</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {cargando ? (
                                    <tr>
                                        <td
                                            colSpan="5"
                                            className="professors-table-feedback"
                                        >
                                            <LoaderCircle
                                                size={18}
                                                className="professors-loading-icon"
                                            />
                                            Cargando profesores...
                                        </td>
                                    </tr>
                                ) : profesoresFiltrados.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="5"
                                            className="professors-table-feedback"
                                        >
                                            {busqueda
                                                ? "No se encontraron profesores."
                                                : "No hay profesores registrados."}
                                        </td>
                                    </tr>
                                ) : (
                                    profesoresFiltrados.map((profesor) => (
                                        <tr key={profesor.profesorId}>
                                            <td>
                                                <div className="professor-name">
                                                    <div className="professor-avatar">
                                                        {obtenerIniciales(
                                                            profesor.nombres,
                                                            profesor.apellidos
                                                        )}
                                                    </div>

                                                    <strong>
                                                        {profesor.nombres}{" "}
                                                        {profesor.apellidos}
                                                    </strong>
                                                </div>
                                            </td>

                                            <td>
                                                {profesor.documento}
                                            </td>

                                            <td>
                                                {profesor.correo}
                                            </td>

                                            <td>
                                                <span
                                                    className={`professor-status ${
                                                        profesor.activo
                                                            ? "active"
                                                            : "inactive"
                                                    }`}
                                                >
                                                    {profesor.activo
                                                        ? "Activo"
                                                        : "Inactivo"}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="professor-actions">
                                                    <button
                                                        type="button"
                                                        className="professor-action view"
                                                        title="Ver detalle"
                                                        aria-label="Ver detalle"
                                                        onClick={() =>
                                                            consultarDetalle(profesor)
                                                        }
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="professor-action edit"
                                                        title="Editar profesor"
                                                        aria-label="Editar profesor"
                                                        onClick={() =>
                                                            abrirEditar(profesor)
                                                        }
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className={`professor-action ${
                                                            profesor.activo
                                                                ? "deactivate"
                                                                : "activate"
                                                        }`}
                                                        title={
                                                            profesor.activo
                                                                ? "Desactivar cuenta"
                                                                : "Activar cuenta"
                                                        }
                                                        aria-label={
                                                            profesor.activo
                                                                ? "Desactivar cuenta"
                                                                : "Activar cuenta"
                                                        }
                                                        onClick={() =>
                                                            confirmarCambioEstado(
                                                                profesor
                                                            )
                                                        }
                                                    >
                                                        {profesor.activo
                                                            ? <UserX size={17} />
                                                            : <UserCheck size={17} />}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <p className="profesores-admin-results">
                        Mostrando {profesoresFiltrados.length} de{" "}
                        {totalProfesores} profesores.
                    </p>
                </div>
            </section>

            {/* MODAL DE CREACIÓN Y EDICIÓN */}

            {(modal === "crear" || modal === "editar") && (
                <div className="professor-modal-overlay">
                    <div className="professor-modal professor-form-modal">

                        <div className="professor-modal-header">
                            <div>
                                <h2>
                                    {modal === "crear"
                                        ? "Registrar profesor"
                                        : "Editar profesor"}
                                </h2>

                                <p>
                                    {modal === "crear"
                                        ? "Completa los datos para crear una cuenta."
                                        : "Actualiza la información del profesor."}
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
                            className="professor-form"
                            onSubmit={guardarProfesor}
                        >
                            <div className="professor-form-field">
                                <label htmlFor="documento">
                                    Documento
                                </label>

                                <input
                                    id="documento"
                                    name="documento"
                                    type="text"
                                    value={formulario.documento}
                                    onChange={manejarCambio}
                                    maxLength={30}
                                    required
                                    disabled={guardando}
                                />
                            </div>

                            <div className="professor-form-field">
                                <label htmlFor="nombres">
                                    Nombres
                                </label>

                                <input
                                    id="nombres"
                                    name="nombres"
                                    type="text"
                                    value={formulario.nombres}
                                    onChange={manejarCambio}
                                    maxLength={100}
                                    required
                                    disabled={guardando}
                                />
                            </div>

                            <div className="professor-form-field">
                                <label htmlFor="apellidos">
                                    Apellidos
                                </label>

                                <input
                                    id="apellidos"
                                    name="apellidos"
                                    type="text"
                                    value={formulario.apellidos}
                                    onChange={manejarCambio}
                                    maxLength={100}
                                    required
                                    disabled={guardando}
                                />
                            </div>

                            <div className="professor-form-field">
                                <label htmlFor="correo">
                                    Correo electrónico
                                </label>

                                <input
                                    id="correo"
                                    name="correo"
                                    type="email"
                                    value={formulario.correo}
                                    onChange={manejarCambio}
                                    maxLength={150}
                                    required
                                    disabled={guardando}
                                />
                            </div>

                            {modal === "crear" && (
                                <div className="professor-form-field">
                                    <label htmlFor="contrasena">
                                        Contraseña inicial
                                    </label>

                                    <input
                                        id="contrasena"
                                        name="contrasena"
                                        type="password"
                                        value={formulario.contrasena}
                                        onChange={manejarCambio}
                                        minLength={8}
                                        required
                                        disabled={guardando}
                                        autoComplete="new-password"
                                    />

                                    <small>
                                        Debe contener al menos 8 caracteres.
                                    </small>
                                </div>
                            )}

                            <div className="professor-form-field">
                                <label htmlFor="descripcionPerfil">
                                    Descripción del perfil
                                </label>

                                <textarea
                                    id="descripcionPerfil"
                                    name="descripcionPerfil"
                                    value={formulario.descripcionPerfil}
                                    onChange={manejarCambio}
                                    maxLength={1000}
                                    rows={4}
                                    disabled={guardando}
                                    placeholder="Escribe una descripción profesional..."
                                />
                            </div>

                            <div className="professor-form-actions">
                                <button
                                    type="button"
                                    className="professor-form-cancel"
                                    onClick={cerrarModal}
                                    disabled={guardando}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="professor-form-submit"
                                    disabled={guardando}
                                >
                                    {guardando
                                        ? "Guardando..."
                                        : modal === "crear"
                                            ? "Registrar profesor"
                                            : "Guardar cambios"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* CARGANDO DETALLE */}

            {modal === "cargandoDetalle" && (
                <div className="professor-modal-overlay">
                    <div className="professor-modal-loading">
                        <LoaderCircle
                            size={24}
                            className="professors-loading-icon"
                        />
                        Consultando información del profesor...
                    </div>
                </div>
            )}

            {/* MODAL DE DETALLE */}

            {modal === "detalle" && profesorSeleccionado && (
                <div className="professor-modal-overlay">
                    <div className="professor-modal">

                        <div className="professor-modal-header">
                            <div>
                                <h2>Detalle del profesor</h2>
                                <p>Información de la cuenta registrada.</p>
                            </div>

                            <button
                                type="button"
                                onClick={cerrarModal}
                                aria-label="Cerrar modal"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="professor-modal-content">
                            <div className="professor-detail-avatar">
                                {obtenerIniciales(
                                    profesorSeleccionado.nombres,
                                    profesorSeleccionado.apellidos
                                )}
                            </div>

                            <h3>
                                {profesorSeleccionado.nombres}{" "}
                                {profesorSeleccionado.apellidos}
                            </h3>

                            <span
                                className={`professor-status ${
                                    profesorSeleccionado.activo
                                        ? "active"
                                        : "inactive"
                                }`}
                            >
                                {profesorSeleccionado.activo
                                    ? "Cuenta activa"
                                    : "Cuenta inactiva"}
                            </span>

                            <div className="professor-detail-grid">
                                <div>
                                    <span>Documento</span>
                                    <strong>
                                        {profesorSeleccionado.documento}
                                    </strong>
                                </div>

                                <div>
                                    <span>Correo electrónico</span>
                                    <strong>
                                        {profesorSeleccionado.correo}
                                    </strong>
                                </div>

                                <div className="professor-detail-description">
                                    <span>Descripción del perfil</span>
                                    <p>
                                        {profesorSeleccionado.descripcionPerfil ||
                                            "Sin descripción registrada."}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                className={`professor-detail-status-button ${
                                    profesorSeleccionado.activo
                                        ? "deactivate"
                                        : "activate"
                                }`}
                                onClick={() =>
                                    confirmarCambioEstado(
                                        profesorSeleccionado
                                    )
                                }
                            >
                                {profesorSeleccionado.activo
                                    ? "Desactivar cuenta"
                                    : "Activar cuenta"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* CONFIRMACIÓN DE CAMBIO DE ESTADO */}

            {modal === "confirmarEstado" && profesorSeleccionado && (
                <div className="professor-confirm-overlay">
                    <div className="professor-confirm-modal">
                        <div className="professor-confirm-icon">
                            {profesorSeleccionado.activo
                                ? <UserX size={27} />
                                : <UserCheck size={27} />}
                        </div>

                        <h2>
                            {profesorSeleccionado.activo
                                ? "¿Desactivar profesor?"
                                : "¿Activar profesor?"}
                        </h2>

                        <p>
                            ¿Estás segura de que deseas{" "}
                            <strong>
                                {profesorSeleccionado.activo
                                    ? "desactivar"
                                    : "activar"}
                            </strong>{" "}
                            la cuenta de{" "}
                            <strong>
                                {profesorSeleccionado.nombres}{" "}
                                {profesorSeleccionado.apellidos}
                            </strong>?
                        </p>

                        <div className="professor-confirm-actions">
                            <button
                                type="button"
                                className="professor-confirm-cancel"
                                onClick={() => setModal("detalle")}
                                disabled={cambiandoEstado}
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                className={
                                    profesorSeleccionado.activo
                                        ? "professor-confirm-danger"
                                        : "professor-confirm-primary"
                                }
                                onClick={ejecutarCambioEstado}
                                disabled={cambiandoEstado}
                            >
                                {cambiandoEstado
                                    ? "Procesando..."
                                    : "Confirmar"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL DE RESULTADO */}

            {modal === "resultado" && resultado && (
                <div className="professor-confirm-overlay">
                    <div className="professor-confirm-modal">
                        <div
                            className={`professor-confirm-icon ${resultado.tipo}`}
                        >
                            {resultado.tipo === "success"
                                ? <CheckCircle size={27} />
                                : <AlertCircle size={27} />}
                        </div>

                        <h2>{resultado.titulo}</h2>

                        <p>{resultado.mensaje}</p>

                        <div className="professor-confirm-actions">
                            <button
                                type="button"
                                className="professor-confirm-primary"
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

export default ProfesoresAdmin;
