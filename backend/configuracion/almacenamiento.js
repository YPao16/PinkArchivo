const mongoose = require('mongoose');

function obtenerAlmacenamiento() {
    const baseDatos = mongoose.connection.db;

    if (!baseDatos) {
        throw new Error('MongoDB no esta conectado');
    }

    return new mongoose.mongo.GridFSBucket(baseDatos, {
        bucketName: 'documentosPDF'
    });
}

module.exports = obtenerAlmacenamiento;