// server.js
const express        = require('express');
const cookieParser   = require('cookie-parser');
const http           = require('http');
const { Server }     = require('socket.io');
const gatoRoutes     = require('./routers/gatoRoutes');
const cheerioRoutes  = require('./routers/cheerioRoutes');
const { iniciarChat } = require('./socket/chatSocket');

const app    = express();
const server = http.createServer(app);
const io     = new Server(server);
const PORT   = 3000;

app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/', gatoRoutes);
app.use('/', cheerioRoutes);

// Iniciar lógica del chat en su propio módulo
iniciarChat(io);

// 404
app.use((req, res) => {
    res.status(404).sendFile(__dirname + '/public/404.html');
});

server.listen(PORT, () => {
    console.log('Programación Web - Cuidado de Gatos');
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log(`Chat disponible en http://localhost:${PORT}/chat.html`);
    console.log(`Cheerio disponible en http://localhost:${PORT}/api/cheerio`);
});