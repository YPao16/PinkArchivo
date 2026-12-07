
const Documento = require('../modelos/Documento');
const fs = require('fs').promises;
const ruta = require('path');
const mongoose = require('mongoose');

// Eliminar un archivo del almacenamiento local
const eliminarArchivoLocal = async (ubicacion) => {
    try {
        await fs.unlink(ubicacion);
    } catch (error) {
        if (error.code !== 'ENOENT') {
            console.error('Error al eliminar archivo:', error.message);
        }
    }
};

// Comprobar la cabecera del PDF
const verificarPDF = async (ubicacion) => {
    const archivo = await fs.open(ubicacion, 'r');

    try {
        const contenido = Buffer.alloc(5);
        await archivo.read(contenido, 0, 5, 0);

        return contenido.toString() === '%PDF-';
    } finally {
        await archivo.close();
    }
};

// Subir un documento
const crearDocumento = async (req, res) => {
    try {
        const { nombre, categoria, descripcion } = req.body;

        // Verificar los campos obligatorios
        if (
            typeof nombre !== 'string' ||
            typeof categoria !== 'string' ||
            !nombre.trim() ||
            !categoria.trim() ||
            (descripcion !== undefined &&
                typeof descripcion !== 'string')
        ) {
            if (req.file) {
                await eliminarArchivoLocal(req.file.path);
            }

            return res.status(400).json({
                mensaje: 'El nombre y la categoria son obligatorios'
            });
        }

        // Verificar que exista un archivo
        if (!req.file) {
            return res.status(400).json({
                mensaje: 'Debes seleccionar un archivo PDF'
            });
        }

        // Comprobar la cabecera del archivo
        const pdfValido = await verificarPDF(req.file.path);

        if (!pdfValido) {
            await eliminarArchivoLocal(req.file.path);

            return res.status(400).json({
                mensaje: 'El archivo no tiene una cabecera PDF valida'
            });
        }

        // Crear el documento
        const nuevoDocumento = new Documento({
            usuario: req.usuario._id,
            nombre,
            categoria,
            descripcion: descripcion || '',
            nombreOriginal: req.file.originalname,
            nombreArchivo: req.file.filename,
            tamano: req.file.size
        });

        // Guardar la informacion en MongoDB
        await nuevoDocumento.save();

        res.status(201).json({
            mensaje: 'Documento guardado correctamente',
            documento: nuevoDocumento
        });

    } catch (error) {
        if (req.file) {
            await eliminarArchivoLocal(req.file.path);
        }

        console.error('Error al guardar documento:', error.message);

        res.status(500).json({
            mensaje: 'Error al guardar el documento'
        });
    }
};

// Consultar los documentos del usuario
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
        console.error('Error al consultar documentos:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar los documentos'
        });
    }
};


const carpetaArchivos = ruta.join(__dirname, '../archivos');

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

// Visualizar un PDF
const visualizarDocumento = async (req, res, next) => {
    try {
        const documento = await buscarDocumento(req);

        if (!documento) {
            return res.status(404).json({
                mensaje: 'Documento no encontrado'
            });
        }

        const ubicacion = ruta.join(
            carpetaArchivos,
            documento.nombreArchivo
        );

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'inline');
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('X-Content-Type-Options', 'nosniff');

        res.sendFile(ubicacion, (error) => {
            if (error) next(error);
        });

    } catch (error) {
        next(error);
    }
};

// Descargar un PDF
const descargarDocumento = async (req, res, next) => {
    try {
        const documento = await buscarDocumento(req);

        if (!documento) {
            return res.status(404).json({
                mensaje: 'Documento no encontrado'
            });
        }

        const ubicacion = ruta.join(
            carpetaArchivos,
            documento.nombreArchivo
        );

        res.setHeader('Cache-Control', 'no-store');

        res.download(
            ubicacion,
            documento.nombreOriginal,
            (error) => {
                if (error) next(error);
            }
        );

    } catch (error) {
        next(error);
    }
};

// Actualizar un documento
const actualizarDocumento = async (req, res) => {
    let guardado = false;

    try {
        const documento = await buscarDocumento(req);

        if (!documento) {
            if (req.file) {
                await eliminarArchivoLocal(req.file.path);
            }

            return res.status(404).json({
                mensaje: 'Documento no encontrado'
            });
        }

        const { nombre, categoria, descripcion } = req.body;

        if (
            typeof nombre !== 'string' ||
            typeof categoria !== 'string' ||
            !nombre.trim() ||
            !categoria.trim() ||
            (descripcion !== undefined &&
                typeof descripcion !== 'string')
        ) {
            if (req.file) {
                await eliminarArchivoLocal(req.file.path);
            }

            return res.status(400).json({
                mensaje: 'Completa los campos correctamente'
            });
        }

        const archivoAnterior = documento.nombreArchivo;

        documento.nombre = nombre.trim();
        documento.categoria = categoria.trim();
        documento.descripcion = descripcion || '';
        documento.fechaActualizacion = new Date();

        // Reemplazar el PDF si se envio uno nuevo
        if (req.file) {
            const pdfValido = await verificarPDF(req.file.path);

            if (!pdfValido) {
                await eliminarArchivoLocal(req.file.path);

                return res.status(400).json({
                    mensaje: 'El archivo PDF no es valido'
                });
            }

            documento.nombreOriginal = req.file.originalname;
            documento.nombreArchivo = req.file.filename;
            documento.tamano = req.file.size;
        }

        await documento.save();
        guardado = true;

        // Eliminar el PDF anterior
        if (req.file) {
            await eliminarArchivoLocal(
                ruta.join(carpetaArchivos, archivoAnterior)
            );
        }

        res.json({
            mensaje: 'Documento actualizado correctamente',
            documento
        });

    } catch (error) {
        if (req.file && !guardado) {
            await eliminarArchivoLocal(req.file.path);
        }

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

        await documento.deleteOne();

        await eliminarArchivoLocal(
            ruta.join(carpetaArchivos, documento.nombreArchivo)
        );

        res.json({
            mensaje: 'Documento eliminado correctamente'
        });

    } catch (error) {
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
