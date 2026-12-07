
const express = require('express');
const multer = require('multer');

const {
    crearDocumento,
    obtenerDocumentos,
    obtenerDocumento,
    visualizarDocumento,
    descargarDocumento,
    actualizarDocumento,
    eliminarDocumento
} = require('../controladores/controladorDocumentos');

const verificarToken = require(
    '../intermediarios/autenticacion'
);

const subirArchivo = require(
    '../intermediarios/subirArchivo'
);

const enrutador = express.Router();

// Proteger todas las rutas
enrutador.use(verificarToken);

// Crear documento
enrutador.post(
    '/',
    subirArchivo.single('archivo'),
    crearDocumento
);

// Consultar documentos
enrutador.get('/', obtenerDocumentos);

// Consultar un documento
enrutador.get('/:id', obtenerDocumento);

// Visualizar PDF
enrutador.get('/:id/visualizar', visualizarDocumento);

// Descargar PDF
enrutador.get('/:id/descargar', descargarDocumento);

// Actualizar documento
enrutador.put(
    '/:id',
    subirArchivo.single('archivo'),
    actualizarDocumento
);

// Eliminar documento
enrutador.delete('/:id', eliminarDocumento);

// Controlar errores de Multer
enrutador.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                mensaje: 'El archivo no debe superar los 10 MB'
            });
        }

        return res.status(400).json({
            mensaje: 'Error al subir el archivo'
        });
    }

    if (error.message === 'Solo se permiten archivos PDF') {
        return res.status(400).json({
            mensaje: error.message
        });
    }

    next(error);
});

module.exports = enrutador;
