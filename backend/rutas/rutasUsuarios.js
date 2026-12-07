
const express = require('express');

const {
    registrarUsuario,
    iniciarSesion,
    obtenerPerfil,
    actualizarPerfil,
    cambiarContrasena
} = require('../controladores/controladorUsuarios');

const verificarToken = require(
    '../intermediarios/autenticacion'
);

const enrutador = express.Router();

// Rutas publicas
enrutador.post('/registro', registrarUsuario);
enrutador.post('/iniciar-sesion', iniciarSesion);

// Rutas protegidas
enrutador.get('/perfil', verificarToken, obtenerPerfil);

enrutador.put(
    '/perfil',
    verificarToken,
    actualizarPerfil
);

enrutador.put(
    '/contrasena',
    verificarToken,
    cambiarContrasena
);

module.exports = enrutador;
