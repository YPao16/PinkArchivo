function validarContrasena(contrasena) {
    return (
        typeof contrasena === 'string' &&
        contrasena.length >= 8 &&
        /[A-ZÁÉÍÓÚÑ]/.test(contrasena) &&
        /[\p{P}\p{S}]/u.test(contrasena) &&
        Buffer.byteLength(contrasena, 'utf8') <= 72
    );
}

module.exports = validarContrasena;