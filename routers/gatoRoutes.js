// ============================================================
// gatoRoutes.js
// Aquí definimos las URLs (rutas) del servidor y decidimos
// qué funciones se ejecutan cuando alguien hace una petición.
// El orden importa: primero va el middleware (validación),
// y después el controlador (lógica principal).
// ============================================================

const express = require('express');
const router = express.Router();
const gatoController = require('../controllers/gatoController');
const gatoMiddlewares = require('../middleware/gatoMiddlewares');

// Ruta POST: solicitar guía de cuidados
// Primero valida los campos (middleware), luego procesa la solicitud (controlador)
router.post('/registrar-idea', gatoMiddlewares.validarSolicitud, gatoController.registrarSolicitud);

// Ruta POST: iniciar sesión
// Primero valida que los campos no vengan vacíos, luego verifica credenciales
router.post('/login', gatoMiddlewares.validarLogin, gatoController.iniciarSesion);

// Ruta GET: panel de administrador
// Primero verifica que el admin esté autenticado (cookie), luego muestra el panel
router.get('/admin', gatoMiddlewares.verificarSesionAdmin, gatoController.verPanelAdmin);

module.exports = router;
