const express = require('express');
const router = express.Router();
const prescricoesController = require('../controllers/prescricoesController');
const { verificarToken, verificarPerfil } = require('../middleware/auth');

router.use(verificarToken);

router.post('/', verificarPerfil('profissional'), prescricoesController.criarPrescricao);
router.get('/paciente/:paciente_id', prescricoesController.listarPrescricoesPaciente);

module.exports = router;
