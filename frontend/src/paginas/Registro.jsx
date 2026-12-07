
import { useState } from 'react';
import { solicitud } from '../servicios/api';

import CampoContrasena, {
    validarContrasena
} from '../componentes/CampoContrasena';

export default function Registro({ irInicioSesion }) {
    const [datos, setDatos] = useState({
        nombreUsuario: '',
        correo: '',
        contrasena: '',
        confirmarContrasena: ''
    });

    const [mensaje, setMensaje] = useState('');
    const [cargando, setCargando] = useState(false);

    function cambiar(evento) {
        setDatos({
            ...datos,
            [evento.target.name]: evento.target.value
        });
    }

    async function registrar(evento) {
        evento.preventDefault();
        setMensaje('');

        if (!validarContrasena(datos.contrasena)) {
            setMensaje(
                'La contraseña no cumple los requisitos'
            );
            return;
        }

        if (
            datos.contrasena !==
            datos.confirmarContrasena
        ) {
            setMensaje('Las contraseñas no coinciden');
            return;
        }

        setCargando(true);

        try {
            await solicitud(
                '/usuarios/registro',
                'POST',
                datos
            );

            irInicioSesion();

        } catch (error) {
            setMensaje(error.message);

        } finally {
            setCargando(false);
        }
    }

    return (
        <div className="pantalla-acceso">
            <div className="tarjeta-acceso">
                <div className="marca">PinkVault</div>

                <p className="subtitulo">
                    Mi archivo digital
                </p>

                <h2>Crear cuenta</h2>

                <form onSubmit={registrar}>
                    <label htmlFor="nombreRegistro">
                        Nombre de usuario
                    </label>

                    <input
                        id="nombreRegistro"
                        name="nombreUsuario"
                        placeholder="Elige un usuario"
                        autoComplete="username"
                        value={datos.nombreUsuario}
                        onChange={cambiar}
                        minLength={3}
                        required
                    />

                    <label htmlFor="correoRegistro">
                        Correo electrónico
                    </label>

                    <input
                        id="correoRegistro"
                        type="email"
                        name="correo"
                        placeholder="correo@ejemplo.com"
                        value={datos.correo}
                        onChange={cambiar}
                        required
                    />

                    <label htmlFor="claveRegistro">
                        Contraseña
                    </label>

                    <CampoContrasena
                        id="claveRegistro"
                        name="contrasena"
                        placeholder="Crea una contraseña"
                        autoComplete="new-password"
                        value={datos.contrasena}
                        onChange={cambiar}
                        mostrarRequisitos
                        required
                    />

                    <label htmlFor="confirmarRegistro">
                        Confirmar contraseña
                    </label>

                    <CampoContrasena
                        id="confirmarRegistro"
                        name="confirmarContrasena"
                        placeholder="Repite tu contraseña"
                        autoComplete="new-password"
                        value={datos.confirmarContrasena}
                        onChange={cambiar}
                        required
                    />

                    {datos.confirmarContrasena && (
                        <small className={
                            datos.contrasena ===
                            datos.confirmarContrasena
                                ? 'requisito-cumplido'
                                : 'requisito-incorrecto'
                        }>
                            {datos.contrasena ===
                            datos.confirmarContrasena
                                ? '✓ Las contraseñas coinciden'
                                : 'Las contraseñas no coinciden'}
                        </small>
                    )}

                    {mensaje && (
                        <p className="error">{mensaje}</p>
                    )}

                    <button
                        className="boton-principal"
                        disabled={cargando}
                    >
                        {cargando
                            ? 'Registrando...'
                            : 'Crear cuenta'}
                    </button>
                </form>

                <p className="texto-acceso">
                    ¿Ya tienes una cuenta?

                    <button
                        className="enlace"
                        onClick={irInicioSesion}
                    >
                        Inicia sesión
                    </button>
                </p>
            </div>
        </div>
    );
}
