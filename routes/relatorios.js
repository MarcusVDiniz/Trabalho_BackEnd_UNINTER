const express = require('express');
const router = express.Router();
const relatoriosController = require('../controllers/relatoriosController');
const { verificarToken, verificarPerfil } = require('../middleware/auth');

router.use(verificarToken);
router.use(verificarPerfil('administrador'));

// GET /api/v1/relatorios/atendimentos - Relatório de atendimentos
router.get('/atendimentos', relatoriosController.relatorioAtendimentos);

module.exports = router;
