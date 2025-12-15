// Rotas de Pacientes
const express = require('express');
const router = express.Router();
const pacientesController = require('../controllers/pacientesController');
const { verificarToken, verificarPerfil } = require('../middleware/auth');

// Todas as rotas requerem autenticação
router.use(verificarToken);

// POST /api/v1/pacientes - Criar paciente (Admin/Secretaria)
router.post('/', 
  verificarPerfil('administrador', 'secretaria'),
  pacientesController.criarPaciente
);

// GET /api/v1/pacientes - Listar pacientes (Admin/Profissional/Secretaria)
router.get('/', 
  verificarPerfil('administrador', 'profissional', 'secretaria'),
  pacientesController.listarPacientes
);

// GET /api/v1/pacientes/:id - Obter paciente específico
router.get('/:id', 
  pacientesController.obterPaciente
);

// PUT /api/v1/pacientes/:id - Atualizar paciente
router.put('/:id', 
  pacientesController.atualizarPaciente
);

// DELETE /api/v1/pacientes/:id - Excluir paciente (Admin)
router.delete('/:id', 
  verificarPerfil('administrador'),
  pacientesController.excluirPaciente
);

module.exports = router;
