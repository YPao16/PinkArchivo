
const Usuario = require('../modelos/Usuario');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const validarContrasena = require('../utilidades/validarContrasena');

// Datos públicos del usuario
const datosUsuario = (usuario) => ({
    id: usuario._id,
    nombreUsuario: usuario.nombreUsuario,
    correo: usuario.correo,
    fechaRegistro: usuario.fechaRegistro
});

// Registrar usuario
const registrarUsuario = async (req, res) => {
    try {
        const {
            nombreUsuario,
            correo,
            contrasena,
            confirmarContrasena
        } = req.body;

        if (
            typeof nombreUsuario !== 'string' ||
            typeof correo !== 'string' ||
            typeof contrasena !== 'string' ||
            typeof confirmarContrasena !== 'string' ||
            nombreUsuario.trim().length < 3 ||
            !correo.trim()
        ) {
            return res.status(400).json({
                mensaje: 'Completa todos los campos correctamente'
            });
        }

        const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formatoCorreo.test(correo.trim())) {
            return res.status(400).json({
                mensaje: 'Correo electrónico no válido'
            });
        }

        if (!validarContrasena(contrasena)) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener mínimo 8 caracteres, una mayúscula y un carácter especial, sin superar 72 bytes'
            });
        }

        if (contrasena !== confirmarContrasena) {
            return res.status(400).json({
                mensaje: 'Las contraseñas no coinciden'
            });
        }

        const nombreExistente = await Usuario.findOne({
            nombreUsuario: nombreUsuario.trim()
        });

        if (nombreExistente) {
            return res.status(409).json({
                mensaje: 'El nombre de usuario ya está ocupado'
            });
        }

        const correoExistente = await Usuario.findOne({
            correo: correo.trim().toLowerCase()
        });

        if (correoExistente) {
            return res.status(409).json({
                mensaje: 'El correo ya está registrado'
            });
        }

        const contrasenaCifrada = await bcrypt.hash(
            contrasena, 12
        );

        const usuario = new Usuario({
            nombreUsuario: nombreUsuario.trim(),
            correo: correo.trim().toLowerCase(),
            contrasena: contrasenaCifrada
        });

        await usuario.save();

        res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            usuario: datosUsuario(usuario)
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                mensaje: 'El usuario o correo ya está registrado'
            });
        }

        console.error(error.message);

        res.status(500).json({
            mensaje: 'Error al registrar usuario'
        });
    }
};

// Iniciar sesión con nombre de usuario
const iniciarSesion = async (req, res) => {
    try {
        const { nombreUsuario, contrasena } = req.body;

        if (
            typeof nombreUsuario !== 'string' ||
            typeof contrasena !== 'string' ||
            !nombreUsuario.trim() ||
            !contrasena ||
            Buffer.byteLength(contrasena, 'utf8') > 72
        ) {
            return res.status(400).json({
                mensaje: 'Ingresa un usuario y contraseña válidos'
            });
        }

        const usuario = await Usuario.findOne({
            nombreUsuario: nombreUsuario.trim()
        }).select('+contrasena');

        if (!usuario) {
            return res.status(401).json({
                mensaje: 'Usuario o contraseña incorrectos'
            });
        }

        const correcta = await bcrypt.compare(
            contrasena,
            usuario.contrasena
        );

        if (!correcta) {
            return res.status(401).json({
                mensaje: 'Usuario o contraseña incorrectos'
            });
        }

        const token = jwt.sign(
            {
                id: usuario._id.toString(),
                usuarioId: usuario._id.toString(),
                idUsuario: usuario._id.toString()
            },
            process.env.JWT_SECRET,
            { expiresIn: '2h' }
        );

        res.json({
            mensaje: 'Inicio de sesión correcto',
            token,
            usuario: datosUsuario(usuario)
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            mensaje: 'Error al iniciar sesión'
        });
    }
};

// Obtener perfil
const obtenerPerfil = async (req, res) => {
    try {
        const usuario = await Usuario.findById(
            req.usuario._id
        );

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        res.json({
            usuario: datosUsuario(usuario)
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener el perfil'
        });
    }
};

// Actualizar perfil
const actualizarPerfil = async (req, res) => {
    try {
        const { nombreUsuario, correo } = req.body;

        if (
            typeof nombreUsuario !== 'string' ||
            typeof correo !== 'string' ||
            nombreUsuario.trim().length < 3 ||
            !correo.trim()
        ) {
            return res.status(400).json({
                mensaje: 'Completa los campos correctamente'
            });
        }

        const correoNormalizado = correo.trim().toLowerCase();
        const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formatoCorreo.test(correoNormalizado)) {
            return res.status(400).json({
                mensaje: 'Correo electrónico no válido'
            });
        }

        const nombreExistente = await Usuario.findOne({
            nombreUsuario: nombreUsuario.trim(),
            _id: { $ne: req.usuario._id }
        });

        if (nombreExistente) {
            return res.status(409).json({
                mensaje: 'El nombre de usuario ya está ocupado'
            });
        }

        const correoExistente = await Usuario.findOne({
            correo: correoNormalizado,
            _id: { $ne: req.usuario._id }
        });

        if (correoExistente) {
            return res.status(409).json({
                mensaje: 'El correo ya está registrado'
            });
        }

        const usuario = await Usuario.findByIdAndUpdate(
            req.usuario._id,
            {
                nombreUsuario: nombreUsuario.trim(),
                correo: correoNormalizado
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        res.json({
            mensaje: 'Perfil actualizado correctamente',
            usuario: datosUsuario(usuario)
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                mensaje: 'El usuario o correo ya está registrado'
            });
        }

        res.status(500).json({
            mensaje: 'Error al actualizar el perfil'
        });
    }
};

// Cambiar contraseña
const cambiarContrasena = async (req, res) => {
    try {
        const {
            contrasenaActual,
            nuevaContrasena,
            confirmarContrasena
        } = req.body;

        if (
            typeof contrasenaActual !== 'string' ||
            typeof nuevaContrasena !== 'string' ||
            typeof confirmarContrasena !== 'string' ||
            !contrasenaActual ||
            Buffer.byteLength(contrasenaActual, 'utf8') > 72
        ) {
            return res.status(400).json({
                mensaje: 'Completa todos los campos correctamente'
            });
        }

        if (!validarContrasena(nuevaContrasena)) {
            return res.status(400).json({
                mensaje: 'La nueva contraseña debe tener mínimo 8 caracteres, una mayúscula y un carácter especial, sin superar 72 bytes'
            });
        }

        if (nuevaContrasena !== confirmarContrasena) {
            return res.status(400).json({
                mensaje: 'Las contraseñas no coinciden'
            });
        }

        const usuario = await Usuario.findById(
            req.usuario._id
        ).select('+contrasena');

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        const correcta = await bcrypt.compare(
            contrasenaActual,
            usuario.contrasena
        );

        if (!correcta) {
            return res.status(400).json({
                mensaje: 'La contraseña actual es incorrecta'
            });
        }

        usuario.contrasena = await bcrypt.hash(
            nuevaContrasena, 12
        );

        await usuario.save();

        res.json({
            mensaje: 'Contraseña actualizada correctamente'
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            mensaje: 'Error al cambiar la contraseña'
        });
    }
};

module.exports = {
    registrarUsuario,
    iniciarSesion,
    obtenerPerfil,
    actualizarPerfil,
    cambiarContrasena
};
