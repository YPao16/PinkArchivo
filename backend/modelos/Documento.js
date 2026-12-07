const mongoose = require('mongoose');

const esquemaDocumento = new mongoose.Schema({

    usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true,
        index: true
    },

    nombre: {
        type: String,
        required: true,
        trim: true
    },

    categoria: {
        type: String,
        required: true,
        trim: true
    },

    descripcion: {
        type: String,
        default: '',
        trim: true
    },

    nombreOriginal: {
        type: String,
        required: true
    },

    nombreArchivo: {
        type: String,
        required: true
    },

    archivoId: {
        type: mongoose.Schema.Types.ObjectId,
        default: null
    },

    tamano: {
        type: Number,
        required: true
    },

    fechaCreacion: {
        type: Date,
        default: Date.now
    },

    fechaActualizacion: {
        type: Date,
        default: Date.now
    }

});

module.exports = mongoose.model(
    'Documento',
    esquemaDocumento,
    'documentos'
);