const express = require('express');
const router = express.Router();
const lgpdController = require('../controllers/lgpdController');
const { verificarToken, verificarPerfil } = require('../middleware/auth');

router.use(verificarToken);

// GET /api/v1/lgpd/meus-dados - Obter meus dados (paciente)
router.get('/meus-dados', 
  verificarPerfil('paciente'),
  lgpdController.meusDados
);

// DELETE /api/v1/lgpd/excluir-dados - Solicitar exclusão de dados
router.delete('/excluir-dados', 
  verificarPerfil('paciente'),
  lgpdController.excluirDados
);

module.exports = router;
