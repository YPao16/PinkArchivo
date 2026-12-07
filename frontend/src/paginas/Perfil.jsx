
import { useState } from 'react';
import { solicitud } from '../servicios/api';

import CampoContrasena, {
    validarContrasena
} from '../componentes/CampoContrasena';

const contrasenasVacias = {
    contrasenaActual: '',
    nuevaContrasena: '',
    confirmarContrasena: ''
};

export default function Perfil({
    usuario,
    actualizarUsuario
}) {
    const [datos, setDatos] = useState({
        nombreUsuario: usuario.nombreUsuario,
        correo: usuario.correo
    });

    const [contrasenas, setContrasenas] = useState(
        contrasenasVacias
    );

    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');
    const [intento, setIntento] = useState(0);
    const [guardando, setGuardando] = useState(false);
    const [cambiando, setCambiando] = useState(false);

    function cambiarDatos(evento) {
        setDatos({
            ...datos,
            [evento.target.name]: evento.target.value
        });
    }

    function cambiarCampos(evento) {
        setContrasenas({
            ...contrasenas,
            [evento.target.name]: evento.target.value
        });
    }

    function limpiarContrasenas() {
        setContrasenas(contrasenasVacias);
        setIntento(anterior => anterior + 1);
    }

    async function guardarPerfil(evento) {
        evento.preventDefault();

        setError('');
        setMensaje('');
        setGuardando(true);

        try {
            const resultado = await solicitud(
                '/usuarios/perfil',
                'PUT',
                datos
            );

            actualizarUsuario(resultado.usuario);
            setMensaje(resultado.mensaje);

        } catch (error) {
            setError(error.message);

        } finally {
            setGuardando(false);
        }
    }

    async function cambiarContrasena(evento) {
        evento.preventDefault();

        setError('');
        setMensaje('');

        if (!validarContrasena(
            contrasenas.nuevaContrasena
        )) {
            setError(
                'La nueva contraseña no cumple los requisitos'
            );
            return;
        }

        if (
            contrasenas.nuevaContrasena !==
            contrasenas.confirmarContrasena
        ) {
            setError('Las contraseñas no coinciden');
            return;
        }

        setCambiando(true);

        try {
            const resultado = await solicitud(
                '/usuarios/contrasena',
                'PUT',
                contrasenas
            );

            setMensaje(resultado.mensaje);
            limpiarContrasenas();

        } catch (error) {
            setError(error.message);
            limpiarContrasenas();

        } finally {
            setCambiando(false);
        }
    }

    return (
        <section>
            <h1>Mi perfil</h1>

            <p className="subtitulo">
                Administra tu información personal.
            </p>

            {mensaje && (
                <p className="exito">{mensaje}</p>
            )}

            {error && (
                <p className="error">{error}</p>
            )}

            <div className="tarjeta">
                <h2>Información personal</h2>

                <form onSubmit={guardarPerfil}>
                    <label htmlFor="nombrePerfil">
                        Nombre de usuario
                    </label>

                    <input
                        id="nombrePerfil"
                        name="nombreUsuario"
                        value={datos.nombreUsuario}
                        onChange={cambiarDatos}
                        minLength={3}
                        required
                    />

                    <label htmlFor="correoPerfil">
                        Correo electrónico
                    </label>

                    <input
                        id="correoPerfil"
                        type="email"
                        name="correo"
                        value={datos.correo}
                        onChange={cambiarDatos}
                        required
                    />

                    <button
                        className="boton-principal"
                        disabled={guardando}
                    >
                        {guardando
                            ? 'Guardando...'
                            : 'Guardar cambios'}
                    </button>
                </form>
            </div>

            <div className="tarjeta">
                <h2>Cambiar contraseña</h2>

                <form
                    onSubmit={cambiarContrasena}
                    key={intento}
                >
                    <label htmlFor="claveActual">
                        Contraseña actual
                    </label>

                    <CampoContrasena
                        id="claveActual"
                        name="contrasenaActual"
                        placeholder="Escribe tu contraseña actual"
                        autoComplete="current-password"
                        value={contrasenas.contrasenaActual}
                        onChange={cambiarCampos}
                        required
                    />

                    <label htmlFor="claveNueva">
                        Nueva contraseña
                    </label>

                    <CampoContrasena
                        id="claveNueva"
                        name="nuevaContrasena"
                        placeholder="Escribe tu nueva contraseña"
                        autoComplete="new-password"
                        value={contrasenas.nuevaContrasena}
                        onChange={cambiarCampos}
                        mostrarRequisitos
                        required
                    />

                    <label htmlFor="confirmarNueva">
                        Confirmar nueva contraseña
                    </label>

                    <CampoContrasena
                        id="confirmarNueva"
                        name="confirmarContrasena"
                        placeholder="Repite tu nueva contraseña"
                        autoComplete="new-password"
                        value={contrasenas.confirmarContrasena}
                        onChange={cambiarCampos}
                        required
                    />

                    {contrasenas.confirmarContrasena && (
                        <small className={
                            contrasenas.nuevaContrasena ===
                            contrasenas.confirmarContrasena
                                ? 'requisito-cumplido'
                                : 'requisito-incorrecto'
                        }>
                            {contrasenas.nuevaContrasena ===
                            contrasenas.confirmarContrasena
                                ? '✓ Las contraseñas coinciden'
                                : 'Las contraseñas no coinciden'}
                        </small>
                    )}

                    <button
                        className="boton-principal"
                        disabled={cambiando}
                    >
                        {cambiando
                            ? 'Actualizando...'
                            : 'Cambiar contraseña'}
                    </button>
                </form>
            </div>
        </section>
    );
}
