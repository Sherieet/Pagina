const path = require('path');
const { readDb, writeDb } = require('../database/db');

const archivoChatDb    = path.join(__dirname, '../data/chat-db.json');

// CONSULTAS
exports.agregarConsulta = (consulta) => {
    const db = readDb(archivoChatDb, { consultas: [], mensajes: {} });
    db.consultas.push({
        id: db.consultas.length + 1,
        fecha: new Date().toLocaleString('es-CL'),
        ...consulta
    });
    writeDb(archivoChatDb, db);
};

exports.obtenerConsultas = () => {
    const db = readDb(archivoChatDb, { consultas: [], mensajes: {} });
    return db.consultas;
};

// Mensajes del chat
exports.agregarMensaje = (sala, mensaje) => {
    const db = readDb(archivoChatDb, { consultas: [], mensajes: {} });
    if (!db.mensajes[sala]) db.mensajes[sala] = [];
    db.mensajes[sala].push(mensaje);
    if (db.mensajes[sala].length > 200) db.mensajes[sala].shift();
    writeDb(archivoChatDb, db);
};

exports.obtenerMensajes = (sala) => {
    const db = readDb(archivoChatDb, { consultas: [], mensajes: {} });
    return db.mensajes[sala] || [];
};

exports.generarMensajeBienvenida = (nombre, email) => ({
    saludo: `¡Hola ${nombre}! 🐾`,
    mensaje: `Tu guía de cuidados felinos será enviada a ${email}`,
    consejoRapido: 'Recuerda: los gatos necesitan agua fresca todos los días 💧'
});