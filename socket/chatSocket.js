// socket/chatSocket.js
const gatoService = require('../services/gatoService');

const SALAS = ['General', 'Alimentación', 'Salud y Veterinaria', 'Juego y Ejercicio', 'Razas de Gatos'];

function iniciarChat(io) {
    io.on('connection', (socket) => {
        console.log(`✅ Usuario conectado: ${socket.id}`);

        socket.on('pedir_salas', () => {
            socket.emit('lista_salas', SALAS);
        });

        socket.on('unirse_sala', ({ usuario, sala }) => {
            const salasActuales = Array.from(socket.rooms).filter(r => r !== socket.id);
            salasActuales.forEach(s => socket.leave(s));

            socket.join(sala);
            socket.usuario    = usuario;
            socket.salaActual = sala;

            const hist = gatoService.obtenerMensajes(sala);
            socket.emit('historial', hist);

            const msg = {
                tipo: 'sistema',
                texto: `${usuario} se unió a la sala`,
                hora: new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
            };
            gatoService.agregarMensaje(sala, msg);
            io.to(sala).emit('mensaje', msg);
            io.to(sala).emit('notificacion', { tipo: 'unirse', usuario, sala });
        });

        socket.on('enviar_mensaje', ({ sala, texto }) => {
            const msg = {
                tipo: 'texto',
                usuario: socket.usuario,
                texto,
                hora: new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
            };
            gatoService.agregarMensaje(sala, msg);
            io.to(sala).emit('mensaje', msg);
        });

        socket.on('enviar_archivo', ({ sala, nombre, datos, mimeType }) => {
            const msg = {
                tipo: 'archivo',
                usuario: socket.usuario,
                nombre,
                datos,
                mimeType,
                hora: new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
            };
            gatoService.agregarMensaje(sala, msg);
            io.to(sala).emit('mensaje', msg);
        });

        socket.on('disconnect', () => {
            if (socket.salaActual && socket.usuario) {
                const msg = {
                    tipo: 'sistema',
                    texto: `${socket.usuario} salió de la sala`,
                    hora: new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
                };
                gatoService.agregarMensaje(socket.salaActual, msg);
                io.to(socket.salaActual).emit('mensaje', msg);
                io.to(socket.salaActual).emit('notificacion', { tipo: 'salir', usuario: socket.usuario });
            }
            console.log(`❌ Usuario desconectado: ${socket.id}`);
        });
    });
}

module.exports = { iniciarChat };