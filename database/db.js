const fs   = require('fs');
const path = require('path');

function readDb(archivo, valorPorDefecto = []) {
    try {
        if (!fs.existsSync(archivo)) return valorPorDefecto;
        const contenido = fs.readFileSync(archivo, 'utf-8');
        return JSON.parse(contenido);
    } catch {
        return valorPorDefecto;
    }
}

function writeDb(archivo, datos) {
    const carpeta = path.dirname(archivo);
    if (!fs.existsSync(carpeta)) fs.mkdirSync(carpeta, { recursive: true });
    fs.writeFileSync(archivo, JSON.stringify(datos, null, 2), 'utf-8');
}

module.exports = { readDb, writeDb };