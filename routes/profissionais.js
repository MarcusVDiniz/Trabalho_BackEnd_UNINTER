// Rotas de Profissionais
const express = require('express');
const router = express.Router();
const profissionaisController = require('../controllers/profissionaisController');
const { verificarToken, verificarPerfil } = require('../middleware/auth');

router.use(verificarToken);

// POST /api/v1/profissionais - Criar profissional (Admin)
router.post('/', 
  verificarPerfil('administrador'),
  profissionaisController.criarProfissional
);

// GET /api/v1/profissionais - Listar profissionais
router.get('/', profissionaisController.listarProfissionais);

// GET /api/v1/profissionais/:id/agenda - Obter agenda
router.get('/:id/agenda', profissionaisController.obterAgenda);

module.exports = router;
