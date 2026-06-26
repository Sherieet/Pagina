# Nombre del Proyecto: # Cuidado de Gatitos 🐾

## ¿Qué es?
Aplicación web sobre cuidado de gatos desarrollada con Node.js y Express. Permite a los usuarios consultar consejos sobre alimentación, higiene y salud felina, enviar consultas personalizadas mediante un formulario, y chatear en tiempo real con otros usuarios mediante un sistema de chat integrado.

## Tecnologías utilizadas
- **Node.js** y **Express.js** — servidor y rutas
- **Socket.IO** — chat en tiempo real
- **Cheerio** — scraping de contenido externo
- **Cookie-parser** — gestión de sesiones
- **HTML5 semántico** y **CSS3 con Flexbox** — maquetación

## Estructura del proyecto

proyecto pagina web/   
├── public/      
│   ├── index.html           # Página principal      
│   ├── chat.html           # Página del chat     
│   ├── style.css           # Estilos generales     
│   ├── chat.css            # Estilos del chat     
│   ├── chat.js             # Lógica del chat en el cliente     
│   ├── cat1.png            # Imagen silueta de gato   
│   └── caat1.png           # Imagen gato acostado
├── routers/    
│   ├── gatoRoutes.js       # Rutas principales (formulario, login)     
│   └── cheerioRoutes.js    # Rutas de scraping    
├── controllers/    
│   ├── gatoController.js   # Lógica de formulario y login    
│   └── cheerioController.js # Lógica de scraping    
├── middleware/    
│   └── gatoMiddlewares.js  # Validaciones y logs      
├── services/    
│   └── gatoService.js      # Lógica de negocio        
├── socket/        
│   └── chatSocket.js       # Configuración de Socket.IO      
├── database/     
│   └── db.js               # Conexión/manejo de datos    
├── data/    
│   └── chat-db.json        # Historial de mensajes del chat   
├── server.js               # Punto de entrada del servidor   
├── package.json            # Dependencias del proyecto    
└── README.md               # Este archivo, explicación del proyecto en general

## Instalación

1. Clonar o descargar el repositorio
2. Instalar dependencias:
por medio de command prommt
   npm install
sólo se utiliza npm install dado que en package.json quedan guardadas las dependencias que deben descargarse
3. Iniciar el servidor:
```bash
   npm start
   o
   node server.js 
```
4. Abrir en el navegador: `http://localhost:3000`

## ¿Cómo funciona? 

### Página principal
Al acceder al servidor, se carga `index.html` con el header, los consejos y el formulario de consulta. Los estilos usan CSS Flexbox con un diseño glassmorphism en tonos morados.

### Formulario de consulta
El usuario ingresa su nombre, el nombre de su gato, el tipo de alimentación y su consulta. El formulario envía los datos al servidor mediante `POST /registrar-idea`, que los procesa a través del controlador y los almacena.

### Chat en tiempo real
La página `chat.html` establece una conexión WebSocket con el servidor usando Socket.IO. Los mensajes se transmiten en tiempo real a todos los usuarios conectados y se guardan en `data/chat-db.json`.

### Middlewares
Cada petición pasa primero por los middlewares en `middleware/gatoMiddlewares.js`, que registran logs y aplican validaciones antes de llegar al controlador.

### Scraping con Cheerio
Las rutas en `cheerioRoutes.js` permiten obtener información de fuentes externas usando Cheerio para parsear el HTML de otras páginas.

## Propósito
Proyecto académico desarrollado para la asignatura de Programación Web - Ingeniería en Informática, IP Santo Tomás. Tiene como objetivo integrar frontend semántico con backend en Node.js aplicando arquitectura modular, middlewares de seguridad y comunicación en tiempo real.

## Autor
- **Nombre:** Sheriet Ramos
- **Carrera:** Ingeniería en Informática
- **Docente:** Bruno Otárola

