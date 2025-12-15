// Controller de Logs de Auditoria
const db = require('../config/database');

// Listar logs de auditoria
const listarLogs = async (req, res) => {
  try {
    const { usuario_id, acao, data_inicio, data_fim, page = 1, limit = 50 } = req.query;

    const offset = (page - 1) * limit;

    let query = `
      SELECT l.*, u.email as usuario_email, u.perfil
      FROM logs_auditoria l
      LEFT JOIN usuarios u ON l.usuario_id = u.id
      WHERE 1=1
    `;
    
    const params = [];

    if (usuario_id) {
      query += ' AND l.usuario_id = ?';
      params.push(usuario_id);
    }

    if (acao) {
      query += ' AND l.acao LIKE ?';
      params.push(`%${acao}%`);
    }

    if (data_inicio && data_fim) {
      query += ' AND l.criado_em BETWEEN ? AND ?';
      params.push(data_inicio, data_fim);
    }

    query += ' ORDER BY l.criado_em DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [logs] = await db.query(query, params);

    // Formatar resposta
    const resultado = logs.map(log => {
      const item = {
        id: log.id,
        usuario: log.usuario_email,
        perfil: log.perfil,
        acao: log.acao,
        tabela_afetada: log.tabela_afetada,
        registro_id: log.registro_id,
        ip_origem: log.ip_origem,
        data_hora: log.criado_em
      };

      // Adicionar dados anteriores e novos se existirem
      if (log.dados_anteriores) {
        try {
          item.dados_anteriores = JSON.parse(log.dados_anteriores);
        } catch (e) {
          item.dados_anteriores = log.dados_anteriores;
        }
      }

      if (log.dados_novos) {
        try {
          item.dados_novos = JSON.parse(log.dados_novos);
        } catch (e) {
          item.dados_novos = log.dados_novos;
        }
      }

      return item;
    });

    res.json({
      total: resultado.length,
      pagina: parseInt(page),
      logs: resultado
    });

  } catch (erro) {
    console.error('Erro ao listar logs:', erro);
    res.status(500).json({ erro: 'Erro ao buscar logs' });
  }
};

module.exports = {
  listarLogs
};
