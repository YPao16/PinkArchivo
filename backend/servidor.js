
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const rutasUsuarios = require('./rutas/rutasUsuarios');
const rutasDocumentos = require('./rutas/rutasDocumentos');
const Usuario = require('./modelos/Usuario');

const app = express();

// Direcciones permitidas
const origenesPermitidos = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'https://ypao16.github.io'
];

// Configuracion de CORS
app.use(cors({

    origin: (origen, callback) => {

        if (!origen || origenesPermitidos.includes(origen)) {
            callback(null, true);
        } else {
            const error = new Error('Origen no permitido');
            error.status = 403;
            callback(error);
        }

    },

    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],

    allowedHeaders: [
        'Content-Type',
        'Authorization'
    ],

    exposedHeaders: [
        'Content-Disposition'
    ]

}));

app.use(express.json());

app.disable('x-powered-by');

// Ruta principal
app.get('/', (req, res) => {

    res.send('Bienvenido a la API de PinkVault');

});

// Comprobar el estado de la API
app.get('/api/estado', (req, res) => {

    const conectado = mongoose.connection.readyState === 1;

    res.status(conectado ? 200 : 503).json({

        aplicacion: 'PinkVault',
        servidor: 'Activo',
        baseDatos: conectado ? 'Conectada' : 'Desconectada'

    });

});

// Rutas de usuarios
app.use('/api/usuarios', rutasUsuarios);

// Rutas de documentos
app.use('/api/documentos', rutasDocumentos);

// Controlar errores internos
app.use((error, req, res, next) => {

    console.error('Error del servidor:', error.message);

    if (res.headersSent) {
        return next(error);
    }

    if (error.code === 'LIMIT_FILE_SIZE') {

        return res.status(400).json({
            mensaje: 'El archivo no puede superar los 10 MB'
        });

    }

    if (error.code === 'LIMIT_FILE_COUNT' ||
        error.code === 'LIMIT_UNEXPECTED_FILE') {

        return res.status(400).json({
            mensaje: 'Solo puedes subir un archivo PDF'
        });

    }

    if (error.message === 'Solo se permiten archivos PDF') {

        return res.status(400).json({
            mensaje: 'Solo se permiten archivos PDF'
        });

    }

    if (error.status === 403) {

        return res.status(403).json({
            mensaje: 'Origen no permitido'
        });

    }

    res.status(500).json({
        mensaje: 'Error interno del servidor'
    });

});

// Puerto del servidor
const PUERTO = process.env.PORT || 3000;

// Verificar las variables de entorno
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {

    console.error('Faltan variables de entorno');

    process.exit(1);

}

// Conexion con MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)

    .then(async () => {

        await Usuario.init();

        console.log('Conectado a MongoDB Atlas');

        app.listen(PUERTO, '0.0.0.0', () => {

            console.log(
                `Servidor funcionando en el puerto ${PUERTO}`
            );

        });

    })

    .catch((error) => {

        console.error(
            'Error al iniciar el servidor:',
            error.message
        );

        process.exit(1);

    });
