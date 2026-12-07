
export default function Menu({
    usuario,
    pagina,
    cambiarPagina,
    cerrarSesion
}) {
    return (
        <aside className="menu">
            <div className="marca">Mi Archivo Digital</div>
           

            <div className="usuario-menu">
                <div className="avatar">
                    {usuario.nombreUsuario
                        .charAt(0).toUpperCase()}
                </div>
                <strong>{usuario.nombreUsuario}</strong>
            </div>

            <nav>
                <button
                    className={pagina === 'inicio'
                        ? 'activo' : ''}
                    onClick={() => cambiarPagina('inicio')}
                >
                    Inicio
                </button>

                <button
                    className={pagina === 'documentos'
                        ? 'activo' : ''}
                    onClick={() =>
                        cambiarPagina('documentos')
                    }
                >
                    Mis documentos
                </button>

                <button
                    className={pagina === 'perfil'
                        ? 'activo' : ''}
                    onClick={() => cambiarPagina('perfil')}
                >
                    Mi perfil
                </button>
            </nav>

            <button
                className="cerrar-sesion"
                onClick={cerrarSesion}
            >
                Cerrar sesión
            </button>
        </aside>
    );
}
