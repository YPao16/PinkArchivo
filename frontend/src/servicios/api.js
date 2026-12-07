
const URL_API = import.meta.env.DEV
    ? 'http://localhost:3000/api'
    : 'https://pinkarchivo.onrender.com/api';

export async function solicitud(
    direccion,
    metodo = 'GET',
    datos = null
) {
    const token = sessionStorage.getItem('token');

    const encabezados = {};

    if (token) {
        encabezados.Authorization = `Bearer ${token}`;
    }

    const opciones = {
        method: metodo,
        headers: encabezados
    };

    if (datos instanceof FormData) {
        opciones.body = datos;
    } else if (datos !== null) {
        encabezados['Content-Type'] = 'application/json';
        opciones.body = JSON.stringify(datos);
    }

    const respuesta = await fetch(
        URL_API + direccion,
        opciones
    );

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(
            resultado.mensaje || 'Error en la solicitud'
        );
    }

    return resultado;
}

export async function obtenerPDF(id, accion) {
    const token = sessionStorage.getItem('token');

    const respuesta = await fetch(
        `${URL_API}/documentos/${id}/${accion}`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    if (!respuesta.ok) {
        throw new Error('No se pudo obtener el PDF');
    }

    return await respuesta.blob();
}
