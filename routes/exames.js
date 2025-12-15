const express = require('express');
const router = express.Router();
const examesController = require('../controllers/examesController');
const { verificarToken, verificarPerfil } = require('../middleware/auth');

router.use(verificarToken);

router.post('/', verificarPerfil('profissional'), examesController.solicitarExame);
router.get('/paciente/:paciente_id', examesController.listarExamesPaciente);
router.get('/:id', examesController.obterExame);

module.exports = router;
