
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const rutasUsuarios = require('./rutas/rutasUsuarios');
const rutasDocumentos = require('./rutas/rutasDocumentos');
const Usuario = require('./modelos/Usuario');

const app = express();

app.use(cors());
app.use(express.json());

// Ruta principal
app.get('/', (req, res) => {
    res.send('Bienvenido a la API de PinkVault');
});

// Rutas de usuarios
app.use('/api/usuarios', rutasUsuarios);

// Rutas de documentos
app.use('/api/documentos', rutasDocumentos);

// Controlar errores internos
app.use((error, req, res, next) => {
    console.error('Error del servidor:', error.message);

    res.status(500).json({
        mensaje: 'Error interno del servidor'
    });
});

const PUERTO = process.env.PORT || 3000;

// Conexion con MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        await Usuario.init();

        console.log('Conectado a MongoDB Atlas');

        app.listen(PUERTO, () => {
            console.log(
                `Servidor funcionando en http://localhost:${PUERTO}`
            );
        });
    })
    .catch((error) => {
        console.error(
            'Error al iniciar el servidor:', error.message
        );

        process.exit(1);
    });
