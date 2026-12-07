
import { useState } from 'react';

export function validarContrasena(contrasena) {
    return (
        contrasena.length >= 8 &&
        /[A-ZÁÉÍÓÚÑ]/.test(contrasena) &&
        /[\p{P}\p{S}]/u.test(contrasena) &&
        new TextEncoder().encode(contrasena).length <= 72
    );
}

export default function CampoContrasena({
    mostrarRequisitos = false,
    ...propiedades
}) {
    const [visible, setVisible] = useState(false);

    const contrasena = propiedades.value || '';

    const requisitos = [
        {
            texto: 'Mínimo 8 caracteres',
            valido: contrasena.length >= 8
        },
        {
            texto: 'Una letra mayúscula',
            valido: /[A-ZÁÉÍÓÚÑ]/.test(contrasena)
        },
        {
            texto: 'Un carácter especial',
            valido: /[\p{P}\p{S}]/u.test(contrasena)
        }
    ];

    return (
        <div>
            <div className="campo-contrasena">
                <input
                    {...propiedades}
                    type={visible ? 'text' : 'password'}
                />

                <button
                    type="button"
                    className="boton-ver"
                    aria-pressed={visible}
                    onClick={() => setVisible(!visible)}
                >
                    {visible ? 'Ocultar' : 'Ver'}
                </button>
            </div>

            {mostrarRequisitos && (
                <div className="requisitos-contrasena">
                    {requisitos.map(requisito => (
                        <p
                            key={requisito.texto}
                            className={
                                requisito.valido
                                    ? 'requisito-cumplido'
                                    : 'requisito-pendiente'
                            }
                        >
                            {requisito.valido ? '✓' : '○'}
                            {' '}
                            {requisito.texto}
                        </p>
                    ))}
                </div>
            )}
        </div>
    );
}
