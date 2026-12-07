
const jwt = require('jsonwebtoken');
const Usuario = require('../modelos/Usuario');

const verificarToken = async (req, res, next) => {
    try {
        const autorizacion = req.headers.authorization;

        // Verificar que se haya enviado un token
        if (!autorizacion ||
            !autorizacion.startsWith('Bearer ')) {
            return res.status(401).json({
                mensaje: 'Acceso denegado. Debes iniciar sesion'
            });
        }

        // Obtener el token
        const token = autorizacion.split(' ')[1];

        // Verificar que el token sea valido
        const datos = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

        // Buscar al usuario en MongoDB
        const usuario = await Usuario.findById(datos.id);

        if (!usuario) {
            return res.status(401).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        // Guardar los datos del usuario autenticado
        req.usuario = usuario;

        // Continuar con la solicitud
        next();

    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                mensaje: 'Tu sesion ha expirado'
            });
        }

        if (error.name === 'JsonWebTokenError' ||
            error.name === 'CastError') {
            return res.status(401).json({
                mensaje: 'Token no valido'
            });
        }

        res.status(500).json({
            mensaje: 'Error al verificar la autenticacion'
        });
    }
};

module.exports = verificarToken;
