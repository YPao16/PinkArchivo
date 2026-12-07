
const multer = require('multer');
const ruta = require('path');
const crypto = require('crypto');
const fs = require('fs');

// Ubicacion de la carpeta de archivos
const carpetaArchivos = ruta.join(
    __dirname, '../archivos'
);

// Crear la carpeta si no existe
fs.mkdirSync(carpetaArchivos, {
    recursive: true
});

// Configurar el almacenamiento
const almacenamiento = multer.diskStorage({

    destination: (req, archivo, callback) => {
        callback(null, carpetaArchivos);
    },

    filename: (req, archivo, callback) => {
        const nombreUnico =
            crypto.randomUUID() + '.pdf';

        callback(null, nombreUnico);
    }

});

// Aceptar solamente archivos con formato PDF declarado
const filtrarArchivo = (req, archivo, callback) => {

    const extension = ruta.extname(
        archivo.originalname
    ).toLowerCase();

    if (
        archivo.mimetype === 'application/pdf' &&
        extension === '.pdf'
    ) {
        callback(null, true);
    } else {
        callback(
            new Error('Solo se permiten archivos PDF')
        );
    }
};

// Configuracion de Multer
const subirArchivo = multer({

    storage: almacenamiento,

    fileFilter: filtrarArchivo,

    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1
    }

});

module.exports = subirArchivo;
