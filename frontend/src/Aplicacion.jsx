
import { useEffect, useState } from 'react';

import InicioSesion from './paginas/InicioSesion';
import Registro from './paginas/Registro';
import Inicio from './paginas/Inicio';
import Documentos from './paginas/Documentos';
import Perfil from './paginas/Perfil';
import Menu from './componentes/Menu';

import { solicitud } from './servicios/api';

export default function Aplicacion() {
    const [usuario, setUsuario] = useState(null);
    const [pagina, setPagina] = useState('inicio');
    const [registro, setRegistro] = useState(false);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        const token = sessionStorage.getItem('token');

        if (!token) {
            setCargando(false);
            return;
        }

        solicitud('/usuarios/perfil')
            .then(resultado => setUsuario(resultado.usuario))
            .catch(() => {
                sessionStorage.removeItem('token');
            })
            .finally(() => setCargando(false));
    }, []);

    function iniciarSesion(datosUsuario) {
        setUsuario(datosUsuario);
        setPagina('inicio');
    }

    function cerrarSesion() {
        sessionStorage.removeItem('token');
        setUsuario(null);
        setRegistro(false);
        setPagina('inicio');
    }

    if (cargando) {
        return (
            <div className="pantalla-acceso">
                <p>Cargando PinkVault...</p>
            </div>
        );
    }

    if (!usuario) {
        return registro ? (
            <Registro
                irInicioSesion={() => setRegistro(false)}
            />
        ) : (
            <InicioSesion
                alIniciar={iniciarSesion}
                irRegistro={() => setRegistro(true)}
            />
        );
    }

    return (
        <div className="aplicacion">
            <Menu
                usuario={usuario}
                pagina={pagina}
                cambiarPagina={setPagina}
                cerrarSesion={cerrarSesion}
            />

            <main className="contenido">
                {pagina === 'inicio' && (
                    <Inicio
                        usuario={usuario}
                        cambiarPagina={setPagina}
                    />
                )}

                {pagina === 'documentos' && (
                    <Documentos />
                )}

                {pagina === 'perfil' && (
                    <Perfil
                        usuario={usuario}
                        actualizarUsuario={setUsuario}
                    />
                )}
            </main>
        </div>
    );
}
