// Rotas de Consultas
const express = require('express');
const router = express.Router();
const consultasController = require('../controllers/consultasController');
const { verificarToken } = require('../middleware/auth');

router.use(verificarToken);

// POST /api/v1/consultas - Agendar consulta
router.post('/', consultasController.agendarConsulta);

// GET /api/v1/consultas - Listar consultas
router.get('/', consultasController.listarConsultas);

// GET /api/v1/consultas/:id - Obter consulta
router.get('/:id', consultasController.obterConsulta);

// PUT /api/v1/consultas/:id/cancelar - Cancelar consulta
router.put('/:id/cancelar', consultasController.cancelarConsulta);

// PUT /api/v1/consultas/:id/confirmar - Confirmar consulta
router.put('/:id/confirmar', consultasController.confirmarConsulta);

module.exports = router;
