
import { useEffect, useState } from 'react';
import { solicitud } from '../servicios/api';

export default function Inicio({ usuario, cambiarPagina }) {
    const [documentos, setDocumentos] = useState([]);
    const [mensaje, setMensaje] = useState('');

    useEffect(() => {
        solicitud('/documentos')
            .then(resultado =>
                setDocumentos(resultado.documentos)
            )
            .catch(error => setMensaje(error.message));
    }, []);

    const categorias = new Set(
        documentos.map(d => d.categoria)
    ).size;

    const espacio = documentos.reduce(
        (total, d) => total + d.tamano, 0
    );

    return (
        <section>
            <h1>¡Hola, {usuario.nombreUsuario}!</h1>
            <p className="subtitulo">
                Bienvenido a tu archivo digital.
            </p>

            {mensaje && <p className="error">{mensaje}</p>}

            <div className="estadisticas">
                <div className="tarjeta">
                    <p>Mis documentos</p>
                    <h2>{documentos.length}</h2>
                </div>

                <div className="tarjeta">
                    <p>Categorías</p>
                    <h2>{categorias}</h2>
                </div>

                <div className="tarjeta">
                    <p>Espacio utilizado</p>
                    <h2>
                        {(espacio / 1048576).toFixed(2)} MB
                    </h2>
                </div>
            </div>

            <div className="tarjeta">
                <h2>Documentos recientes</h2>

                {documentos.length === 0 && (
                    <p>Todavía no tienes documentos.</p>
                )}

                {documentos.slice(0, 5).map(documento => (
                    <div
                        className="documento-reciente"
                        key={documento._id}
                    >
                        <strong>{documento.nombre}</strong>
                        <p>{documento.categoria}</p>
                    </div>
                ))}

                <button
                    className="boton-principal"
                    onClick={() =>
                        cambiarPagina('documentos')
                    }
                >
                    Ir a mis documentos
                </button>
            </div>
        </section>
    );
}
