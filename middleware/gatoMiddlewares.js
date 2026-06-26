// ============================================================
// gatoMiddlewares.js
// Los middlewares son funciones que se ejecutan ANTES de que
// la solicitud llegue al controlador. Sirven para revisar,
// validar o transformar los datos que envía el usuario.
// ============================================================

// Middleware: validar campos del formulario de consulta sobre el gato
exports.validarSolicitud = (req, res, next) => {
    const { nombre, nombreGato, tipoAlimentacion, consulta } = req.body;

    if (!nombre || !nombreGato || !tipoAlimentacion || !consulta) {
        return res.status(400).send(`
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <title>Error - Cuidado de Gatos</title>
                <link rel="stylesheet" href="/style.css">
            </head>
            <body>
                <main style="padding: 40px; text-align:center;">
                    <h2>⚠️ Campos incompletos</h2>
                    <p>Todos los campos del formulario son obligatorios. ¡No dejes a tu gatito sin respuesta! 🐾</p>
                    <br>
                    <a class="button-8" href="/">Volver e intentar de nuevo</a>
                </main>
            </body>
            </html>
        `);
    }

    next();
};

// Middleware: validar que los campos del login no vengan vacíos
exports.validarLogin = (req, res, next) => {
    const { usuario, clave } = req.body;

    if (!usuario || !clave) {
        return res.status(400).send(`
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <title>Error - Cuidado de Gatos</title>
                <link rel="stylesheet" href="/style.css">
            </head>
            <body>
                <main style="padding: 40px; text-align:center;">
                    <h2>⚠️ Error de validación</h2>
                    <p>Debes ingresar usuario y clave para iniciar sesión.</p>
                    <br>
                    <a class="button-8" href="/">Volver</a>
                </main>
            </body>
            </html>
        `);
    }

    next();
};

// Middleware: proteger rutas que solo el admin puede ver
// Verifica que la cookie "sesionActiva" exista antes de entrar al panel
exports.verificarSesionAdmin = (req, res, next) => {
    const sesion = req.cookies.sesionActiva;

    if (!sesion || sesion !== 'true') {
        return res.status(403).send(`
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <title>Acceso Denegado - Cuidado de Gatos</title>
                <link rel="stylesheet" href="/style.css">
            </head>
            <body>
                <main style="padding: 40px; text-align:center;">
                    <h2>🔒 Acceso restringido</h2>
                    <p>Debes iniciar sesión como administrador para ver esta página.</p>
                    <br>
                    <a class="button-8" href="/">Volver al inicio</a>
                </main>
            </body>
            </html>
        `);
    }

    next();
};
