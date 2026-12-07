
import { useState } from 'react';
import { solicitud } from '../servicios/api';
import CampoContrasena from '../componentes/CampoContrasena';

export default function InicioSesion({
    alIniciar,
    irRegistro
}) {
    const [nombreUsuario, setNombreUsuario] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [cargando, setCargando] = useState(false);
    const [intento, setIntento] = useState(0);

    async function iniciarSesion(evento) {
        evento.preventDefault();

        setMensaje('');
        setCargando(true);

        try {
            const resultado = await solicitud(
                '/usuarios/iniciar-sesion',
                'POST',
                { nombreUsuario, contrasena }
            );

            sessionStorage.setItem(
                'token',
                resultado.token
            );

            alIniciar(resultado.usuario);

        } catch (error) {
            setMensaje(error.message);
            setNombreUsuario('');
            setContrasena('');
            setIntento(anterior => anterior + 1);

        } finally {
            setCargando(false);
        }
    }

    return (
        <div className="pantalla-acceso">
            <div className="tarjeta-acceso">
                <div className="marca">Mi Archivo Digital</div>

                <p className="subtitulo">
                YPME
                </p>

                <h2>Iniciar sesión</h2>

                <form onSubmit={iniciarSesion}>
                    <label htmlFor="usuario">
                        Nombre de usuario
                    </label>

                    <input
                        id="usuario"
                        type="text"
                        placeholder="Escribe tu usuario"
                        autoComplete="username"
                        value={nombreUsuario}
                        onChange={e =>
                            setNombreUsuario(e.target.value)
                        }
                        required
                    />

                    <label htmlFor="contrasena">
                        Contraseña
                    </label>

                    <CampoContrasena
                        id="contrasena"
                        key={intento}
                        placeholder="Escribe tu contraseña"
                        autoComplete="current-password"
                        value={contrasena}
                        onChange={e =>
                            setContrasena(e.target.value)
                        }
                        required
                    />

                    {mensaje && (
                        <p className="error">{mensaje}</p>
                    )}

                    <button
                        className="boton-principal"
                        disabled={cargando}
                    >
                        {cargando
                            ? 'Ingresando...'
                            : 'Iniciar sesión'}
                    </button>
                </form>

                <p className="texto-acceso">
                    ¿No tienes una cuenta?

                    <button
                        className="enlace"
                        onClick={irRegistro}
                    >
                        Regístrate
                    </button>
                </p>
            </div>
        </div>
    );
}
