const express = require('express');
const router = express.Router();
const unidadesController = require('../controllers/unidadesController');

// GET /api/v1/unidades - Listar unidades (pública)
router.get('/', unidadesController.listarUnidades);

module.exports = router;
