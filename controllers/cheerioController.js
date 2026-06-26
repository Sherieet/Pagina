// controllers/cheerioController.js
const cheerio = require('cheerio');
const fs      = require('fs');
const path    = require('path');

exports.analizarIndex = (req, res) => {
    const html = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf-8');
    const $    = cheerio.load(html);

    const resultado = {
        titulo:         $('title').text(),
        primerH1:       $('h1').first().text(),
        cantidadLinks:  $('a').length,
        formularios:    $('form').map((i, el) => ({
            accion: $(el).attr('action') || 'sin acción',
            metodo: $(el).attr('method') || 'GET',
            campos: $(el).find('input, textarea, select').map((j, campo) => ({
                tipo:   $(campo).attr('type') || $(campo).prop('tagName').toLowerCase(),
                nombre: $(campo).attr('name') || 'sin nombre'
            })).get()
        })).get()
    };

    res.json(resultado);
};