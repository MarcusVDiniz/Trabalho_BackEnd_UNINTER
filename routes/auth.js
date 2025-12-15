// Rotas de Autenticação
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verificarToken } = require('../middleware/auth');

// POST /api/v1/auth/signup - Cadastro de novo usuário
router.post('/signup', authController.signup);

// POST /api/v1/auth/login - Login
router.post('/login', authController.login);

// POST /api/v1/auth/recuperar-senha - Recuperar senha
router.post('/recuperar-senha', authController.recuperarSenha);

// POST /api/v1/auth/logout - Logout (requer autenticação)
router.post('/logout', verificarToken, authController.logout);

module.exports = router;
