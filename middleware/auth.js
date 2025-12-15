// Middleware de autenticação JWT
const jwt = require('jsonwebtoken');
const db = require('../config/database');

// Middleware para verificar token JWT
const verificarToken = async (req, res, next) => {
  try {
    // Pegar token do header
    const authHeader = req.headers['authorization'];
    
    if (!authHeader) {
      return res.status(401).json({
        erro: 'Token não fornecido'
      });
    }

    // Token vem no formato: Bearer <token>
    const token = authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        erro: 'Token inválido'
      });
    }

    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Verificar se usuário ainda existe e está ativo
    const [usuarios] = await db.query(
      'SELECT id, email, perfil, ativo FROM usuarios WHERE id = ?',
      [decoded.id]
    );

    if (usuarios.length === 0 || !usuarios[0].ativo) {
      return res.status(401).json({
        erro: 'Usuário não encontrado ou inativo'
      });
    }

    // Adicionar dados do usuário na requisição
    req.usuario = usuarios[0];
    next();
    
  } catch (erro) {
    console.error('Erro ao verificar token:', erro);
    
    if (erro.name === 'JsonWebTokenError') {
      return res.status(401).json({
        erro: 'Token inválido'
      });
    }
    
    if (erro.name === 'TokenExpiredError') {
      return res.status(401).json({
        erro: 'Token expirado'
      });
    }
    
    return res.status(500).json({
      erro: 'Erro ao verificar autenticação'
    });
  }
};

// Middleware para verificar perfil de usuário
const verificarPerfil = (...perfisPermitidos) => {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({
        erro: 'Usuário não autenticado'
      });
    }

    if (!perfisPermitidos.includes(req.usuario.perfil)) {
      return res.status(403).json({
        erro: 'Acesso negado. Você não tem permissão para esta ação'
      });
    }

    next();
  };
};

module.exports = {
  verificarToken,
  verificarPerfil
};
