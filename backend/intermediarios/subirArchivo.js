
const multer = require('multer');
const ruta = require('path');

// Almacenamiento temporal en memoria
const almacenamiento = multer.memoryStorage();

// Aceptar solamente archivos PDF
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
