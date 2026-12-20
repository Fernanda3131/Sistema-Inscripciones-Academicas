import { useCallback, useEffect, useState } from "react";
import {
    Search,
    Users,
    Eye,
    Pencil,
    UserCheck,
    UserX,
    ChevronLeft,
    ChevronRight,
    X,
    LoaderCircle
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import administracionService from "../../services/administradorServices";
import "../../styles/estudiantes-admin.css";

function EstudiantesAdmin() {
    const [estudiantes, setEstudiantes] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [pagina, setPagina] = useState(1);

    const [totalRegistros, setTotalRegistros] = useState(0);
    const [totalPaginas, setTotalPaginas] = useState(0);

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    const [estudianteSeleccionado, setEstudianteSeleccionado] =
        useState(null);

    const [cargandoDetalle, setCargandoDetalle] = useState(false);
    const [estudianteEnProceso, setEstudianteEnProceso] = useState(null);

    const [datosEdicion, setDatosEdicion] = useState({
        documento: "",
        nombres: "",
        apellidos: "",
        correo: ""
    });
    const [guardandoEdicion, setGuardandoEdicion] = useState(false);

    const [modal, setModal] = useState(null);
    const [resultado, setResultado] = useState(null);

    const cargarEstudiantes = useCallback(async () => {
        setCargando(true);
        setError("");

        try {
            const respuesta =
                await administracionService.obtenerEstudiantes(
                    pagina,
                    10,
                    busqueda
                );

            setEstudiantes(respuesta.estudiantes ?? []);
            setTotalRegistros(respuesta.totalRegistros ?? 0);
            setTotalPaginas(respuesta.totalPaginas ?? 0);
        } catch (error) {
            setError(
                error.response?.data?.mensaje ||
                "No fue posible cargar los estudiantes."
            );
        } finally {
            setCargando(false);
        }
    }, [pagina, busqueda]);

    useEffect(() => {
        const temporizador = setTimeout(() => {
            cargarEstudiantes();
        }, 350);

        return () => clearTimeout(temporizador);
    }, [cargarEstudiantes]);

    const manejarBusqueda = (valor) => {
        setBusqueda(valor);
        setPagina(1);
    };

    const consultarDetalle = async (estudianteId) => {
        setCargandoDetalle(true);
        setEstudianteSeleccionado(null);
        setError("");

        try {
            const detalle =
                await administracionService
                    .obtenerDetalleEstudiante(estudianteId);

            setEstudianteSeleccionado(detalle);
        } catch (error) {
            setError(
                error.response?.data?.mensaje ||
                "No fue posible consultar el detalle del estudiante."
            );
        } finally {
            setCargandoDetalle(false);
        }
    };

    const abrirConfirmacionEstado = (estudiante) => {
        setModal({
            tipo: "confirmacion",
            estudiante
        });
    };

    const ejecutarCambioEstado = async () => {
        if (!modal?.estudiante || estudianteEnProceso !== null) {
            return;
        }

        const estudiante = modal.estudiante;
        const nuevoEstado = !estudiante.activo;

        setEstudianteEnProceso(estudiante.estudianteId);

        try {
            await administracionService.cambiarEstadoEstudiante(
                estudiante.estudianteId,
                nuevoEstado
            );

            if (
                estudianteSeleccionado?.estudianteId ===
                estudiante.estudianteId
            ) {
                setEstudianteSeleccionado((actual) => ({
                    ...actual,
                    activo: nuevoEstado
                }));
            }

            setResultado({
                tipo: "exito",
                titulo: nuevoEstado
                    ? "Cuenta activada"
                    : "Cuenta desactivada",
                mensaje: nuevoEstado
                    ? "El estudiante ya puede acceder nuevamente al sistema."
                    : "La cuenta del estudiante ha sido desactivada correctamente."
            });

            setModal({ tipo: "resultado" });

            await cargarEstudiantes();
        } catch (error) {
            setResultado({
                tipo: "error",
                titulo: "No se pudo actualizar",
                mensaje:
                    error.response?.data?.mensaje ||
                    "Ocurrió un error al intentar cambiar el estado de la cuenta."
            });

            setModal({ tipo: "resultado" });
        } finally {
            setEstudianteEnProceso(null);
        }
    };

    const abrirModalEdicion = (estudiante) => {
        setDatosEdicion({
            documento: estudiante.documento,
            nombres: estudiante.nombres,
            apellidos: estudiante.apellidos,
            correo: estudiante.correo
        });

        setModal({
            tipo: "editar",
            estudiante
        });

        setError("");
    };

    const manejarCambioEdicion = (e) => {
        const { name, value } = e.target;

        setDatosEdicion((actual) => ({
            ...actual,
            [name]: value
        }));
    };

    const guardarEdicion = async (e) => {
        e.preventDefault();

        if (!modal?.estudiante || guardandoEdicion) {
            return;
        }

        const estudianteId = modal.estudiante.estudianteId;

        const datosActualizados = {
            documento: datosEdicion.documento.trim(),
            nombres: datosEdicion.nombres.trim(),
            apellidos: datosEdicion.apellidos.trim(),
            correo: datosEdicion.correo.trim()
        };

        if (
            !datosActualizados.documento ||
            !datosActualizados.nombres ||
            !datosActualizados.apellidos ||
            !datosActualizados.correo
        ) {
            setError("Todos los campos son obligatorios.");
            return;
        }

        setGuardandoEdicion(true);
        setError("");

        try {
            await administracionService.actualizarEstudiante(
                estudianteId,
                datosActualizados
            );

            setEstudiantes((actuales) =>
                actuales.map((estudiante) =>
                    estudiante.estudianteId === estudianteId
                        ? { ...estudiante, ...datosActualizados }
                        : estudiante
                )
            );

            setEstudianteSeleccionado((actual) => {
                if (actual?.estudianteId !== estudianteId) {
                    return actual;
                }

                return {
                    ...actual,
                    ...datosActualizados
                };
            });

            setResultado({
                tipo: "exito",
                titulo: "Información actualizada",
                mensaje: "Los datos del estudiante se actualizaron correctamente."
            });

            setModal({ tipo: "resultado" });
        } catch (error) {
            setResultado({
                tipo: "error",
                titulo: "No se pudo actualizar",
                mensaje:
                    error.response?.data?.mensaje ||
                    "Ocurrió un error al actualizar la información del estudiante."
            });

            setModal({ tipo: "resultado" });
        } finally {
            setGuardandoEdicion(false);
        }
    };

    const cerrarDetalle = () => {
        if (estudianteEnProceso !== null) return;

        setEstudianteSeleccionado(null);
    };

    const cerrarModalResultado = () => {
        setModal(null);
        setResultado(null);
    };

    return (
        <DashboardLayout>
            <section className="estudiantes-admin">

                {/* Encabezado */}
                <header className="estudiantes-admin-header">
                    <div>
                        <span className="estudiantes-admin-eyebrow">
                            ADMINISTRACIÓN
                        </span>

                        <h1>Gestión de estudiantes</h1>

                        <p>
                            Consulta y administra las cuentas de los
                            estudiantes registrados en el sistema.
                        </p>
                    </div>

                    <div className="estudiantes-admin-total">
                        <Users size={22} />

                        <div>
                            <strong>{totalRegistros}</strong>
                            <span>Estudiantes registrados</span>
                        </div>
                    </div>
                </header>

                {/* Listado */}
                <div className="estudiantes-admin-panel">
                    <div className="estudiantes-admin-toolbar">
                        <div>
                            <h2>Listado de estudiantes</h2>
                            <p>Busca y administra los registros.</p>
                        </div>

                        <div className="estudiantes-admin-search">
                            <Search size={19} />

                            <input
                                type="search"
                                placeholder="Buscar por nombre o documento..."
                                value={busqueda}
                                onChange={(e) =>
                                    manejarBusqueda(e.target.value)
                                }
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="estudiantes-admin-message error">
                            {error}
                        </div>
                    )}

                    <div className="estudiantes-admin-table-container">
                        <table className="estudiantes-admin-table">
                            <thead>
                                <tr>
                                    <th>Estudiante</th>
                                    <th>Documento</th>
                                    <th>Correo electrónico</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {cargando ? (
                                    <tr>
                                        <td colSpan="5" className="table-feedback">
                                            <LoaderCircle className="loading-icon" />
                                            Cargando estudiantes...
                                        </td>
                                    </tr>
                                ) : estudiantes.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="table-feedback">
                                            No se encontraron estudiantes.
                                        </td>
                                    </tr>
                                ) : (
                                    estudiantes.map((estudiante) => (
                                        <tr key={estudiante.estudianteId}>
                                            <td>
                                                <div className="student-name">
                                                    <div className="student-avatar">
                                                        {estudiante.nombres
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </div>

                                                    <strong>
                                                        {estudiante.nombres}{" "}
                                                        {estudiante.apellidos}
                                                    </strong>
                                                </div>
                                            </td>

                                            <td>{estudiante.documento}</td>

                                            <td>{estudiante.correo}</td>

                                            <td>
                                                <span
                                                    className={`student-status ${
                                                        estudiante.activo
                                                            ? "active"
                                                            : "inactive"
                                                    }`}
                                                >
                                                    {estudiante.activo
                                                        ? "Activo"
                                                        : "Inactivo"}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="student-actions">
                                                    <button
                                                        type="button"
                                                        className="student-action view"
                                                        title="Ver detalle"
                                                        onClick={() =>
                                                            consultarDetalle(
                                                                estudiante.estudianteId
                                                            )
                                                        }
                                                    >
                                                        <Eye size={18} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="student-action edit"
                                                        title="Editar estudiante"
                                                        disabled={estudianteEnProceso !== null}
                                                        onClick={() => abrirModalEdicion(estudiante)}
                                                    >
                                                        <Pencil size={18} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className={`student-action ${
                                                            estudiante.activo
                                                                ? "deactivate"
                                                                : "activate"
                                                        }`}
                                                        title={
                                                            estudiante.activo
                                                                ? "Desactivar cuenta"
                                                                : "Activar cuenta"
                                                        }
                                                        disabled={
                                                            estudianteEnProceso !== null
                                                        }
                                                        onClick={() =>
                                                            abrirConfirmacionEstado(
                                                                estudiante
                                                            )
                                                        }
                                                    >
                                                        {estudiante.activo ? (
                                                            <UserX size={18} />
                                                        ) : (
                                                            <UserCheck size={18} />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Paginación */}
                    <footer className="estudiantes-admin-pagination">
                        <span>
                            Página {pagina} de {totalPaginas}
                            {" · "}
                            {totalRegistros} registros
                        </span>

                        <div>
                            <button
                                type="button"
                                disabled={pagina <= 1 || cargando}
                                onClick={() =>
                                    setPagina((actual) => actual - 1)
                                }
                                aria-label="Página anterior"
                            >
                                <ChevronLeft size={19} />
                            </button>

                            <button
                                type="button"
                                disabled={
                                    pagina >= totalPaginas || cargando
                                }
                                onClick={() =>
                                    setPagina((actual) => actual + 1)
                                }
                                aria-label="Página siguiente"
                            >
                                <ChevronRight size={19} />
                            </button>
                        </div>
                    </footer>
                </div>

                {/* Modal de edición */}
                {modal?.tipo === "editar" && (
                    <div className="student-modal-overlay">
                        <section
                            className="student-modal student-edit-modal"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="student-edit-title"
                        >
                            <header className="student-modal-header">
                                <div>
                                    <h2 id="student-edit-title">
                                        Editar estudiante
                                    </h2>

                                    <p>
                                        Modifica la información personal y de acceso.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setModal(null)}
                                    disabled={guardandoEdicion}
                                    aria-label="Cerrar edición"
                                >
                                    <X size={21} />
                                </button>
                            </header>

                            <form
                                className="student-edit-form"
                                onSubmit={guardarEdicion}
                            >
                                <div className="student-edit-field">
                                    <label htmlFor="documento">
                                        Documento
                                    </label>

                                    <input
                                        id="documento"
                                        name="documento"
                                        type="text"
                                        maxLength={30}
                                        value={datosEdicion.documento}
                                        onChange={manejarCambioEdicion}
                                        required
                                    />
                                </div>

                                <div className="student-edit-field">
                                    <label htmlFor="nombres">
                                        Nombres
                                    </label>

                                    <input
                                        id="nombres"
                                        name="nombres"
                                        type="text"
                                        maxLength={100}
                                        value={datosEdicion.nombres}
                                        onChange={manejarCambioEdicion}
                                        required
                                    />
                                </div>

                                <div className="student-edit-field">
                                    <label htmlFor="apellidos">
                                        Apellidos
                                    </label>

                                    <input
                                        id="apellidos"
                                        name="apellidos"
                                        type="text"
                                        maxLength={100}
                                        value={datosEdicion.apellidos}
                                        onChange={manejarCambioEdicion}
                                        required
                                    />
                                </div>

                                <div className="student-edit-field">
                                    <label htmlFor="correo">
                                        Correo electrónico
                                    </label>

                                    <input
                                        id="correo"
                                        name="correo"
                                        type="email"
                                        maxLength={150}
                                        value={datosEdicion.correo}
                                        onChange={manejarCambioEdicion}
                                        required
                                    />
                                </div>

                                <div className="student-edit-actions">
                                    <button
                                        type="button"
                                        className="student-confirm-cancel"
                                        onClick={() => setModal(null)}
                                        disabled={guardandoEdicion}
                                    >
                                        Cancelar
                                    </button>

                                    <button
                                        type="submit"
                                        className="student-confirm-primary"
                                        disabled={guardandoEdicion}
                                    >
                                        {guardandoEdicion
                                            ? "Guardando..."
                                            : "Guardar cambios"}
                                    </button>
                                </div>
                            </form>
                        </section>
                    </div>
                )}

                {/* Modal de detalle */}
                {(estudianteSeleccionado || cargandoDetalle) && (
                    <div
                        className="student-modal-overlay"
                        onClick={cerrarDetalle}
                    >
                        <section
                            className="student-modal"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="student-modal-title"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <header className="student-modal-header">
                                <div>
                                    <h2 id="student-modal-title">
                                        Detalle del estudiante
                                    </h2>

                                    <p>
                                        Información de la cuenta registrada.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={cerrarDetalle}
                                    aria-label="Cerrar detalle"
                                >
                                    <X size={21} />
                                </button>
                            </header>

                            {cargandoDetalle ? (
                                <div className="modal-loading">
                                    <LoaderCircle className="loading-icon" />
                                    Consultando información...
                                </div>
                            ) : (
                                <div className="student-modal-content">
                                    <div className="student-detail-avatar">
                                        {estudianteSeleccionado.nombres
                                            .charAt(0)
                                            .toUpperCase()}
                                    </div>

                                    <h3>
                                        {estudianteSeleccionado.nombres}{" "}
                                        {estudianteSeleccionado.apellidos}
                                    </h3>

                                    <span
                                        className={`student-status ${
                                            estudianteSeleccionado.activo
                                                ? "active"
                                                : "inactive"
                                        }`}
                                    >
                                        {estudianteSeleccionado.activo
                                            ? "Cuenta activa"
                                            : "Cuenta inactiva"}
                                    </span>

                                    <div className="student-detail-grid">
                                        <div>
                                            <span>Documento</span>
                                            <strong>
                                                {estudianteSeleccionado.documento}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Correo electrónico</span>
                                            <strong>
                                                {estudianteSeleccionado.correo}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>ID de estudiante</span>
                                            <strong>
                                                {estudianteSeleccionado.estudianteId}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Fecha de registro</span>
                                            <strong>
                                                {new Date(
                                                    estudianteSeleccionado.fechaRegistro
                                                ).toLocaleDateString("es-CO")}
                                            </strong>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        className={`student-detail-status-button ${
                                            estudianteSeleccionado.activo
                                                ? "deactivate"
                                                : "activate"
                                        }`}
                                        disabled={estudianteEnProceso !== null}
                                        onClick={() =>
                                            abrirConfirmacionEstado(
                                                estudianteSeleccionado
                                            )
                                        }
                                    >
                                        {estudianteSeleccionado.activo
                                            ? "Desactivar cuenta"
                                            : "Activar cuenta"}
                                    </button>
                                </div>
                            )}
                        </section>
                    </div>
                )}

                {/* Modal de confirmación */}
                {modal?.tipo === "confirmacion" && (
                    <div className="student-confirm-overlay">
                        <section
                            className="student-confirm-modal"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="confirm-title"
                        >
                            <div className="student-confirm-icon">
                                {modal.estudiante.activo ? (
                                    <UserX size={27} />
                                ) : (
                                    <UserCheck size={27} />
                                )}
                            </div>

                            <h2 id="confirm-title">
                                ¿Confirmas esta acción?
                            </h2>

                            <p>
                                ¿Deseas{" "}
                                <strong>
                                    {modal.estudiante.activo
                                        ? "desactivar"
                                        : "activar"}
                                </strong>{" "}
                                la cuenta de{" "}
                                <strong>
                                    {modal.estudiante.nombres}{" "}
                                    {modal.estudiante.apellidos}
                                </strong>
                                ?
                            </p>

                            <div className="student-confirm-actions">
                                <button
                                    type="button"
                                    className="student-confirm-cancel"
                                    onClick={() => setModal(null)}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="button"
                                    className={
                                        modal.estudiante.activo
                                            ? "student-confirm-danger"
                                            : "student-confirm-primary"
                                    }
                                    onClick={ejecutarCambioEstado}
                                    disabled={estudianteEnProceso !== null}
                                >
                                    {estudianteEnProceso !== null
                                        ? "Procesando..."
                                        : "Sí, confirmar"}
                                </button>
                            </div>
                        </section>
                    </div>
                )}

                {/* Modal de resultado */}
                {modal?.tipo === "resultado" && resultado && (
                    <div className="student-confirm-overlay">
                        <section
                            className="student-confirm-modal"
                            role="alertdialog"
                            aria-modal="true"
                            aria-labelledby="result-title"
                        >
                            <div
                                className={`student-confirm-icon ${
                                    resultado.tipo === "exito"
                                        ? "success"
                                        : "error"
                                }`}
                            >
                                {resultado.tipo === "exito" ? (
                                    <UserCheck size={27} />
                                ) : (
                                    <UserX size={27} />
                                )}
                            </div>

                            <h2 id="result-title">{resultado.titulo}</h2>
                            <p>{resultado.mensaje}</p>

                            <div className="student-confirm-actions">
                                <button
                                    type="button"
                                    className="student-confirm-primary"
                                    onClick={cerrarModalResultado}
                                >
                                    Aceptar
                                </button>
                            </div>
                        </section>
                    </div>
                )}
            </section>
        </DashboardLayout>
    );
}

export default EstudiantesAdmin;