
import { useEffect, useState } from 'react';
import {
    solicitud,
    obtenerPDF
} from '../servicios/api';

const categorias = [
    'Documentos personales',
    'Documentos escolares',
    'Certificados y constancias',
    'Comprobantes de domicilio',
    'Becas y apoyos',
    'Otros documentos'
];

const formularioVacio = {
    nombre: '',
    categoria: '',
    descripcion: ''
};

export default function Documentos() {
    const [documentos, setDocumentos] = useState([]);
    const [datos, setDatos] = useState(formularioVacio);
    const [archivo, setArchivo] = useState(null);
    const [editando, setEditando] = useState(null);
    const [mostrar, setMostrar] = useState(false);
    const [busqueda, setBusqueda] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);
    const [vistaPDF, setVistaPDF] = useState('');

    async function cargarDocumentos() {
        try {
            const resultado = await solicitud('/documentos');
            setDocumentos(resultado.documentos);
        } catch (error) {
            setError(error.message);
        }
    }

    useEffect(() => {
        cargarDocumentos();
    }, []);

    useEffect(() => {
        return () => {
            if (vistaPDF) {
                URL.revokeObjectURL(vistaPDF);
            }
        };
    }, [vistaPDF]);

    function cambiar(evento) {
        setDatos({
            ...datos,
            [evento.target.name]: evento.target.value
        });
    }

    function nuevoDocumento() {
        setDatos(formularioVacio);
        setArchivo(null);
        setEditando(null);
        setMostrar(true);
        setError('');
        setMensaje('');
    }

    function editar(documento) {
        setDatos({
            nombre: documento.nombre,
            categoria: documento.categoria,
            descripcion: documento.descripcion || ''
        });

        setArchivo(null);
        setEditando(documento._id);
        setMostrar(true);
        setError('');
        setMensaje('');
    }

    async function guardar(evento) {
        evento.preventDefault();
        setError('');
        setMensaje('');
        setCargando(true);

        const formulario = new FormData();

        formulario.append('nombre', datos.nombre);
        formulario.append('categoria', datos.categoria);
        formulario.append('descripcion', datos.descripcion);

        if (archivo) {
            formulario.append('archivo', archivo);
        }

        try {
            const resultado = await solicitud(
                editando
                    ? `/documentos/${editando}`
                    : '/documentos',
                editando ? 'PUT' : 'POST',
                formulario
            );

            setMensaje(resultado.mensaje);
            setMostrar(false);
            await cargarDocumentos();

        } catch (error) {
            setError(error.message);
        } finally {
            setCargando(false);
        }
    }

    async function eliminar(documento) {
        if (!window.confirm(
            `¿Deseas eliminar "${documento.nombre}"?`
        )) return;

        setError('');
        setMensaje('');

        try {
            const resultado = await solicitud(
                `/documentos/${documento._id}`,
                'DELETE'
            );

            setMensaje(resultado.mensaje);
            await cargarDocumentos();

        } catch (error) {
            setError(error.message);
        }
    }

    async function abrirPDF(documento, accion) {
        setError('');

        try {
            const pdf = await obtenerPDF(
                documento._id,
                accion
            );

            const direccion = URL.createObjectURL(pdf);

            if (accion === 'descargar') {
                const enlace = document.createElement('a');

                enlace.href = direccion;
                enlace.download = documento.nombreOriginal;

                document.body.appendChild(enlace);
                enlace.click();
                enlace.remove();

                setTimeout(() => {
                    URL.revokeObjectURL(direccion);
                }, 1000);
            } else {
                setVistaPDF(direccion);
            }

        } catch (error) {
            setError(error.message);
        }
    }

    const filtrados = documentos.filter(documento =>
        `${documento.nombre} ${documento.categoria}`
            .toLowerCase()
            .includes(busqueda.toLowerCase())
    );

    return (
        <section>
            <div className="encabezado">
                <div>
                    <h1>Mis documentos</h1>
                    <p className="subtitulo">
                        Organiza tus archivos PDF.
                    </p>
                </div>

                <button
                    className="boton-principal"
                    onClick={nuevoDocumento}
                >
                    + Subir documento
                </button>
            </div>

            {mensaje && <p className="exito">{mensaje}</p>}
            {error && <p className="error">{error}</p>}

            <input
                className="buscador"
                placeholder="Buscar documento..."
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
            />

            {mostrar && (
                <div className="tarjeta">
                    <h2>
                        {editando
                            ? 'Editar documento'
                            : 'Nuevo documento'}
                    </h2>

                    <form onSubmit={guardar}>
                        <label>Nombre del documento</label>
                        <input
                            name="nombre"
                            value={datos.nombre}
                            onChange={cambiar}
                            required
                        />

                        <label>Categoría</label>
                        <select
                            name="categoria"
                            value={datos.categoria}
                            onChange={cambiar}
                            required
                        >
                            <option value="">
                                Selecciona una categoría
                            </option>

                            {categorias.map(categoria => (
                                <option key={categoria}>
                                    {categoria}
                                </option>
                            ))}
                        </select>

                        <label>Descripción</label>
                        <textarea
                            name="descripcion"
                            value={datos.descripcion}
                            onChange={cambiar}
                        />

                        <label>
                            {editando
                                ? 'Reemplazar PDF (opcional)'
                                : 'Seleccionar PDF'}
                        </label>

                        <input
                            type="file"
                            accept=".pdf,application/pdf"
                            onChange={e =>
                                setArchivo(e.target.files[0])
                            }
                            required={!editando}
                        />

                        <small>Tamaño máximo: 10 MB</small>

                        <div className="acciones">
                            <button
                                className="boton-principal"
                                disabled={cargando}
                            >
                                {cargando
                                    ? 'Guardando...'
                                    : 'Guardar'}
                            </button>

                            <button
                                type="button"
                                disabled={cargando}
                                onClick={() => setMostrar(false)}
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="lista-documentos">
                {filtrados.length === 0 && (
                    <div className="tarjeta">
                        No se encontraron documentos.
                    </div>
                )}

                {filtrados.map(documento => (
                    <article
                        className="tarjeta documento"
                        key={documento._id}
                    >
                        <div className="icono-pdf">PDF</div>

                        <h3>{documento.nombre}</h3>
                        <span className="categoria">
                            {documento.categoria}
                        </span>

                        <p>{documento.descripcion}</p>

                        <small>
                            {documento.nombreOriginal}
                        </small>

                        <small>
                            {(documento.tamano / 1024)
                                .toFixed(1)} KB
                        </small>

                        <div className="acciones">
                            <button onClick={() =>
                                abrirPDF(documento, 'visualizar')
                            }>
                                Ver
                            </button>

                            <button onClick={() =>
                                abrirPDF(documento, 'descargar')
                            }>
                                Descargar
                            </button>

                            <button onClick={() =>
                                editar(documento)
                            }>
                                Editar
                            </button>

                            <button
                                className="boton-eliminar"
                                onClick={() => eliminar(documento)}
                            >
                                Eliminar
                            </button>
                        </div>
                    </article>
                ))}
            </div>

            {vistaPDF && (
                <div className="fondo-modal">
                    <div className="visor-pdf">
                        <div className="encabezado">
                            <h2>Vista del documento</h2>
                            <button onClick={() => setVistaPDF('')}>
                                Cerrar
                            </button>
                        </div>

                        <iframe
                            src={vistaPDF}
                            title="Documento PDF"
                        />
                    </div>
                </div>
            )}
        </section>
    );
}
