const express = require('express');
const router = express.Router();
const logsController = require('../controllers/logsController');
const { verificarToken, verificarPerfil } = require('../middleware/auth');

router.use(verificarToken);
router.use(verificarPerfil('administrador'));

// GET /api/v1/logs/auditoria - Listar logs
router.get('/auditoria', logsController.listarLogs);

module.exports = router;
