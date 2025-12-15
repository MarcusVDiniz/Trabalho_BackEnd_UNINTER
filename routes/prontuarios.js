// Rotas de Prontuários
const express = require('express');
const router = express.Router();
const prontuariosController = require('../controllers/prontuariosController');
const { verificarToken, verificarPerfil } = require('../middleware/auth');

router.use(verificarToken);

// POST /api/v1/prontuarios - Criar prontuário (Profissional)
router.post('/', 
  verificarPerfil('profissional'),
  prontuariosController.criarProntuario
);

// GET /api/v1/prontuarios/paciente/:paciente_id - Histórico do paciente
router.get('/paciente/:paciente_id', prontuariosController.listarProntuariosPaciente);

// GET /api/v1/prontuarios/:id - Obter prontuário completo
router.get('/:id', prontuariosController.obterProntuario);

module.exports = router;
