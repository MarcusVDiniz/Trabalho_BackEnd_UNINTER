// Middleware para registrar logs de auditoria
const db = require('../config/database');

// Função para registrar log de auditoria
const registrarLog = async (usuario_id, acao, tabela_afetada, registro_id, dados_anteriores, dados_novos, req) => {
  try {
    // Pegar IP do usuário
    const ip_origem = req.ip || req.connection.remoteAddress || 'desconhecido';
    
    // Pegar user agent
    const user_agent = req.get('User-Agent') || 'desconhecido';

    // Inserir log no banco
    await db.query(
      `INSERT INTO logs_auditoria 
       (usuario_id, acao, tabela_afetada, registro_id, dados_anteriores, dados_novos, ip_origem, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        usuario_id,
        acao,
        tabela_afetada,
        registro_id,
        dados_anteriores ? JSON.stringify(dados_anteriores) : null,
        dados_novos ? JSON.stringify(dados_novos) : null,
        ip_origem,
        user_agent
      ]
    );
    
    console.log(`📝 Log registrado: ${acao} - Usuário: ${usuario_id}`);
  } catch (erro) {
    console.error('Erro ao registrar log:', erro);
  }
};

module.exports = {
  registrarLog
};
