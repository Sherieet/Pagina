const gatoService = require('../services/gatoService');

exports.registrarSolicitud = (req, res) => {
    const { nombre, nombreGato, tipoAlimentacion, consulta } = req.body;

    if (tipoAlimentacion === 'Medicada' && consulta.length < 20) {
        return res.status(400).send(`
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <title>Error - Cuidado de Gatos</title>
                <link rel="stylesheet" href="/style.css">
            </head>
            <body>
                <header><h1>Cuidado de Gatitos</h1></header>
                <main>
                    <div style="background:rgba(255,255,255,0.65);backdrop-filter:blur(10px);border:1px solid rgba(240,200,245,0.75);border-radius:12px;max-width:500px;margin:60px auto;padding:40px;text-align:center;box-shadow:0 4px 20px rgba(155,107,181,0.12);">
                        <div style="font-size:60px;margin-bottom:12px;">⚠️</div>
                        <h2 style="color:#9b6bb5;margin-bottom:12px;">Necesitamos más información</h2>
                        <p style="color:#6b3f88;margin-bottom:24px;">Si tu gatito tiene alimentación medicada, cuéntanos más detalles sobre su situación (mínimo 20 caracteres).</p>
                        <a class="button-8" href="/">Volver al inicio</a>
                    </div>
                </main>
                <footer><p>&copy; 2026 - Cuidado de Gatos - IP Santo Tomás</p></footer>
            </body>
            </html>
        `);
    }

    gatoService.agregarConsulta({ nombre, nombreGato, tipoAlimentacion, consulta });
    res.cookie('tokenSesion', 'ST-777', { maxAge: 600000, httpOnly: true });

    res.send(`
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <title>¡Solicitud enviada! - Cuidado de Gatos</title>
            <link rel="stylesheet" href="/style.css">
        </head>
        <body>
            <header><h1>Cuidado de Gatitos</h1></header>
            <main>
                <div style="background:rgba(255,255,255,0.65);backdrop-filter:blur(10px);border:1px solid rgba(240,200,245,0.75);border-radius:12px;max-width:500px;margin:60px auto;padding:40px;text-align:center;box-shadow:0 4px 20px rgba(155,107,181,0.12);">
                    <div style="font-size:60px;margin-bottom:12px;">🐱</div>
                    <h2 style="color:#9b6bb5;margin-bottom:12px;">¡Gracias, ${nombre}!</h2>
                    <p style="color:#6b3f88;margin-bottom:8px;">Hemos recibido tu consulta sobre <strong>${nombreGato}</strong>.</p>
                    <p style="color:#a05abf;margin-bottom:24px;">Pronto te enviaremos una guía personalizada de cuidados felinos. 🐾</p>
                    <a class="button-8" href="/">Volver al inicio</a>
                </div>
            </main>
            <footer><p>&copy; 2026 - Cuidado de Gatos - IP Santo Tomás</p></footer>
        </body>
        </html>
    `);
};

exports.iniciarSesion = (req, res) => {
    const { usuario, clave } = req.body;

    if (usuario === 'admin' && clave === '1234') {
        res.cookie('sesionActiva', 'true', { maxAge: 600000, httpOnly: true });
        res.redirect('/admin');
    } else {
        res.status(401).send(`
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <title>Error - Cuidado de Gatos</title>
                <link rel="stylesheet" href="/style.css">
            </head>
            <body>
                <header><h1>Cuidado de Gatitos</h1></header>
                <main>
                    <div style="background:rgba(255,255,255,0.65);backdrop-filter:blur(10px);border:1px solid rgba(240,200,245,0.75);border-radius:12px;max-width:500px;margin:60px auto;padding:40px;text-align:center;box-shadow:0 4px 20px rgba(155,107,181,0.12);">
                        <div style="font-size:60px;margin-bottom:12px;">❌</div>
                        <h2 style="color:#9b6bb5;margin-bottom:12px;">Acceso denegado</h2>
                        <p style="color:#6b3f88;margin-bottom:24px;">Usuario o clave incorrectos. Por favor intenta de nuevo.</p>
                        <a class="button-8" href="/">Volver</a>
                    </div>
                </main>
                <footer><p>&copy; 2026 - Cuidado de Gatos - IP Santo Tomás</p></footer>
            </body>
            </html>
        `);
    }
};

exports.verPanelAdmin = (req, res) => {
    const consultas = gatoService.obtenerConsultas();

    const filasConsultas = consultas.length === 0
        ? `<tr><td colspan="6" style="text-align:center;color:#a05abf;padding:20px;">Aún no hay consultas registradas 🐾</td></tr>`
        : consultas.map(c => `
            <tr>
                <td>${c.id}</td>
                <td>${c.fecha}</td>
                <td>${c.nombre}</td>
                <td>${c.nombreGato}</td>
                <td>${c.tipoAlimentacion}</td>
                <td>${c.consulta}</td>
            </tr>
        `).join('');

    res.send(`
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <title>Panel Admin - Cuidado de Gatos</title>
            <link rel="stylesheet" href="/style.css">
            <style>
                @import url('https://fonts.googleapis.com/css2?family=Quicksand:wght@400;600;700&display=swap');
                body { background: #fff8fe; font-family: 'Quicksand', cursive; }
                .admin-panel {
                    max-width: 1000px;
                    margin: 30px auto;
                    padding: 30px;
                    background: rgba(255,255,255,0.65);
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(240,200,245,0.75);
                    border-radius: 12px;
                    box-shadow: 0 4px 20px rgba(155,107,181,0.12);
                }
                .admin-panel h2 { color: #9b6bb5; margin-bottom: 8px; }
                .admin-panel p.subtitulo { color: #a05abf; margin-bottom: 25px; }
                table { width: 100%; border-collapse: collapse; font-size: 14px; }
                th {
                    background: linear-gradient(135deg, #d4a8e8, #c090d8);
                    color: #fff;
                    padding: 11px 14px;
                    text-align: left;
                    font-weight: 700;
                }
                td {
                    padding: 10px 14px;
                    border-bottom: 1px solid rgba(240,200,245,0.6);
                    vertical-align: top;
                    color: #5a3a6e;
                }
                tr:hover td { background: rgba(255,240,255,0.5); }
                .badge {
                    background: linear-gradient(135deg, #f0c8f0, #d4a8e8);
                    color: #5a2070;
                    padding: 5px 14px;
                    border-radius: 20px;
                    font-size: 13px;
                    font-weight: 700;
                }
                .acciones { display: flex; gap: 12px; margin-bottom: 20px; align-items: center; }
            </style>
        </head>
        <body>
            <div class="admin-panel">
                <h2>🛠️ Panel de Administración</h2>
                <p class="subtitulo">Aquí puedes revisar todas las consultas enviadas por los usuarios.</p>
                <div class="acciones">
                    <span class="badge">Total consultas: ${consultas.length}</span>
                    <a class="button-8" href="/">Volver al inicio</a>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Fecha</th>
                            <th>Nombre</th>
                            <th>Gato</th>
                            <th>Alimentación</th>
                            <th>Consulta</th>
                        </tr>
                    </thead>
                    <tbody>${filasConsultas}</tbody>
                </table>
            </div>
        </body>
        </html>
    `);
};