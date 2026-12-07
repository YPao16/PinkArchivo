
const Documento = require('../modelos/Documento');
const obtenerAlmacenamiento = require('../configuracion/almacenamiento');
const mongoose = require('mongoose');
const crypto = require('crypto');
const fs = require('fs').promises;
const ruta = require('path');
const { pipeline } = require('stream/promises');

const carpetaArchivos = ruta.join(__dirname, '../archivos');

// Comprobar la cabecera del PDF
const verificarPDF = (archivo) => {
    return (
        archivo &&
        Buffer.isBuffer(archivo.buffer) &&
        archivo.buffer.subarray(0, 5).toString() === '%PDF-'
    );
};

// Guardar un PDF en MongoDB
const guardarArchivo = async (archivo, usuarioId) => {

    const almacenamiento = obtenerAlmacenamiento();
    const nombreUnico = crypto.randomUUID() + '.pdf';

    return new Promise((resolve, reject) => {

        const subida = almacenamiento.openUploadStream(
            nombreUnico,
            {
                metadata: {
                    usuario: usuarioId,
                    nombreOriginal: archivo.originalname,
                    tipo: 'application/pdf'
                }
            }
        );

        subida.on('error', reject);

        subida.on('finish', () => {
            resolve({
                archivoId: subida.id,
                nombreArchivo: nombreUnico
            });
        });

        subida.end(archivo.buffer);
    });
};

// Eliminar un PDF de MongoDB
const eliminarArchivo = async (archivoId) => {

    if (!archivoId) return;

    try {
        const almacenamiento = obtenerAlmacenamiento();

        await almacenamiento.delete(archivoId);

    } catch (error) {
        console.error(
            'Error al eliminar archivo:',
            error.message
        );
    }
};

// Eliminar un PDF anterior del almacenamiento local
const eliminarArchivoLocal = async (nombreArchivo) => {

    if (!nombreArchivo) return;

    try {
        await fs.unlink(
            ruta.join(
                carpetaArchivos,
                ruta.basename(nombreArchivo)
            )
        );

    } catch (error) {
        if (error.code !== 'ENOENT') {
            console.error(error.message);
        }
    }
};

// Buscar un documento que pertenezca al usuario
const buscarDocumento = async (req) => {

    if (!mongoose.isValidObjectId(req.params.id)) {
        return null;
    }

    return await Documento.findOne({
        _id: req.params.id,
        usuario: req.usuario._id
    });
};

// Validar los datos del documento
const validarDatos = (nombre, categoria, descripcion) => {

    return (
        typeof nombre === 'string' &&
        typeof categoria === 'string' &&
        nombre.trim() !== '' &&
        categoria.trim() !== '' &&
        (
            descripcion === undefined ||
            typeof descripcion === 'string'
        )
    );
};

// Crear un documento
const crearDocumento = async (req, res) => {

    let archivoGuardado = null;
    let documentoGuardado = false;

    try {

        const {
            nombre,
            categoria,
            descripcion
        } = req.body;

        if (!validarDatos(nombre, categoria, descripcion)) {

            return res.status(400).json({
                mensaje: 'El nombre y la categoria son obligatorios'
            });
        }

        if (!req.file) {

            return res.status(400).json({
                mensaje: 'Debes seleccionar un archivo PDF'
            });
        }

        if (!verificarPDF(req.file)) {

            return res.status(400).json({
                mensaje: 'El archivo PDF no es valido'
            });
        }

        // Guardar el PDF en GridFS
        archivoGuardado = await guardarArchivo(
            req.file,
            req.usuario._id
        );

        // Guardar la informacion del documento
        const nuevoDocumento = new Documento({

            usuario: req.usuario._id,
            nombre: nombre.trim(),
            categoria: categoria.trim(),
            descripcion: descripcion || '',
            nombreOriginal: req.file.originalname,
            nombreArchivo: archivoGuardado.nombreArchivo,
            archivoId: archivoGuardado.archivoId,
            tamano: req.file.size

        });

        await nuevoDocumento.save();
        documentoGuardado = true;

        res.status(201).json({
            mensaje: 'Documento guardado correctamente',
            documento: nuevoDocumento
        });

    } catch (error) {

        if (archivoGuardado && !documentoGuardado) {
            await eliminarArchivo(
                archivoGuardado.archivoId
            );
        }

        console.error(
            'Error al guardar documento:',
            error.message
        );

        res.status(500).json({
            mensaje: 'Error al guardar el documento'
        });
    }
};

// Consultar todos los documentos del usuario
const obtenerDocumentos = async (req, res) => {

    try {

        const documentos = await Documento.find({

            usuario: req.usuario._id

        }).sort({ fechaCreacion: -1 });

        res.status(200).json({

            mensaje: 'Documentos obtenidos correctamente',
            total: documentos.length,
            documentos

        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            mensaje: 'Error al consultar los documentos'
        });
    }
};

// Consultar un documento individual
const obtenerDocumento = async (req, res) => {

    try {

        const documento = await buscarDocumento(req);

        if (!documento) {

            return res.status(404).json({
                mensaje: 'Documento no encontrado'
            });
        }

        res.json({ documento });

    } catch (error) {

        res.status(500).json({
            mensaje: 'Error al consultar el documento'
        });
    }
};

// Visualizar un documento PDF
const visualizarDocumento = async (req, res, next) => {

    try {

        const documento = await buscarDocumento(req);

        if (!documento) {

            return res.status(404).json({
                mensaje: 'Documento no encontrado'
            });
        }

        res.setHeader(
            'Content-Type',
            'application/pdf'
        );

        res.setHeader(
            'Content-Disposition',
            'inline'
        );

        res.setHeader(
            'Cache-Control',
            'no-store'
        );

        res.setHeader(
            'X-Content-Type-Options',
            'nosniff'
        );

        // Visualizar desde GridFS
        if (documento.archivoId) {

            const almacenamiento = obtenerAlmacenamiento();

            const archivos = await almacenamiento.find({
                _id: documento.archivoId,
                'metadata.usuario': req.usuario._id
            }).toArray();

            if (archivos.length === 0) {
                return res.status(404)
                    .type('json')
                    .json({
                        mensaje: 'Archivo PDF no encontrado'
                    });
            }

            await pipeline(
                almacenamiento.openDownloadStream(
                    documento.archivoId
                ),
                res
            );

        } else {

            // Compatibilidad con documentos anteriores
            const ubicacion = ruta.join(
                carpetaArchivos,
                ruta.basename(documento.nombreArchivo)
            );

            res.sendFile(ubicacion, (error) => {
                if (error) next(error);
            });
        }

    } catch (error) {
        next(error);
    }
};

// Descargar un documento PDF
const descargarDocumento = async (req, res, next) => {

    try {

        const documento = await buscarDocumento(req);

        if (!documento) {

            return res.status(404).json({
                mensaje: 'Documento no encontrado'
            });
        }

        res.setHeader(
            'Cache-Control',
            'no-store'
        );

        res.setHeader(
            'X-Content-Type-Options',
            'nosniff'
        );

        // Descargar desde GridFS
        if (documento.archivoId) {

            const almacenamiento = obtenerAlmacenamiento();

            const archivos = await almacenamiento.find({
                _id: documento.archivoId,
                'metadata.usuario': req.usuario._id
            }).toArray();

            if (archivos.length === 0) {

                return res.status(404).json({
                    mensaje: 'Archivo PDF no encontrado'
                });
            }

            res.attachment(
                documento.nombreOriginal
            );

            res.setHeader(
                'Content-Type',
                'application/pdf'
            );

            await pipeline(
                almacenamiento.openDownloadStream(
                    documento.archivoId
                ),
                res
            );

        } else {

            // Descargar documentos anteriores
            const ubicacion = ruta.join(
                carpetaArchivos,
                ruta.basename(documento.nombreArchivo)
            );

            res.download(
                ubicacion,
                documento.nombreOriginal,
                (error) => {
                    if (error) next(error);
                }
            );
        }

    } catch (error) {
        next(error);
    }
};

// Actualizar un documento
const actualizarDocumento = async (req, res) => {

    let archivoNuevo = null;
    let guardado = false;

    try {

        const documento = await buscarDocumento(req);

        if (!documento) {

            return res.status(404).json({
                mensaje: 'Documento no encontrado'
            });
        }

        const {
            nombre,
            categoria,
            descripcion
        } = req.body;

        if (!validarDatos(nombre, categoria, descripcion)) {

            return res.status(400).json({
                mensaje: 'Completa los campos correctamente'
            });
        }

        if (req.file && !verificarPDF(req.file)) {

            return res.status(400).json({
                mensaje: 'El archivo PDF no es valido'
            });
        }

        const archivoAnteriorId = documento.archivoId;
        const nombreAnterior = documento.nombreArchivo;

        documento.nombre = nombre.trim();
        documento.categoria = categoria.trim();
        documento.descripcion = descripcion || '';
        documento.fechaActualizacion = new Date();

        // Reemplazar el PDF
        if (req.file) {

            archivoNuevo = await guardarArchivo(
                req.file,
                req.usuario._id
            );

            documento.archivoId = archivoNuevo.archivoId;

            documento.nombreArchivo =
                archivoNuevo.nombreArchivo;

            documento.nombreOriginal =
                req.file.originalname;

            documento.tamano = req.file.size;
        }

        await documento.save();
        guardado = true;

        // Eliminar el archivo anterior
        if (req.file) {

            if (archivoAnteriorId) {

                await eliminarArchivo(
                    archivoAnteriorId
                );

            } else {

                await eliminarArchivoLocal(
                    nombreAnterior
                );
            }
        }

        res.json({
            mensaje: 'Documento actualizado correctamente',
            documento
        });

    } catch (error) {

        if (archivoNuevo && !guardado) {

            await eliminarArchivo(
                archivoNuevo.archivoId
            );
        }

        console.error(error.message);

        res.status(500).json({
            mensaje: 'Error al actualizar el documento'
        });
    }
};

// Eliminar un documento
const eliminarDocumento = async (req, res) => {

    try {

        const documento = await buscarDocumento(req);

        if (!documento) {

            return res.status(404).json({
                mensaje: 'Documento no encontrado'
            });
        }

        const archivoId = documento.archivoId;
        const nombreArchivo = documento.nombreArchivo;

        await documento.deleteOne();

        // Eliminar el PDF correspondiente
        if (archivoId) {

            await eliminarArchivo(archivoId);

        } else {

            await eliminarArchivoLocal(nombreArchivo);
        }

        res.json({
            mensaje: 'Documento eliminado correctamente'
        });

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            mensaje: 'Error al eliminar el documento'
        });
    }
};

module.exports = {

    crearDocumento,
    obtenerDocumentos,
    obtenerDocumento,
    visualizarDocumento,
    descargarDocumento,
    actualizarDocumento,
    eliminarDocumento

};
