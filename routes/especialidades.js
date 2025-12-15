const express = require('express');
const router = express.Router();
const especialidadesController = require('../controllers/especialidadesController');

// GET /api/v1/especialidades - Listar especialidades (pública)
router.get('/', especialidadesController.listarEspecialidades);

module.exports = router;
