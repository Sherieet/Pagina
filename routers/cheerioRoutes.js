// routers/cheerioRoutes.js
const express           = require('express');
const router            = express.Router();
const cheerioController = require('../controllers/cheerioController');

router.get('/api/cheerio', cheerioController.analizarIndex);

module.exports = router;