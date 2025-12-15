// Controller de Relatórios
const db = require('../config/database');

// Relatório de atendimentos
const relatorioAtendimentos = async (req, res) => {
  try {
    const { data_inicio, data_fim, unidade_id, especialidade_id } = req.query;

    // Parâmetros padrão
    const inicio = data_inicio || '2025-01-01';
    const fim = data_fim || new Date().toISOString().split('T')[0];

    // Total de atendimentos
    let query = 'SELECT COUNT(*) as total FROM consultas WHERE data_hora BETWEEN ? AND ?';
    let params = [inicio, fim];

    if (unidade_id) {
      query += ' AND unidade_id = ?';
      params.push(unidade_id);
    }

    const [totalResult] = await db.query(query, params);
    const total = totalResult[0].total;

    // Por status
    const [porStatus] = await db.query(
      `SELECT status, COUNT(*) as total 
       FROM consultas 
       WHERE data_hora BETWEEN ? AND ?
       GROUP BY status`,
      [inicio, fim]
    );

    // Por especialidade
    const [porEspecialidade] = await db.query(
      `SELECT e.nome as especialidade, COUNT(*) as total
       FROM consultas c
       JOIN profissionais_saude p ON c.profissional_id = p.id
       JOIN especialidades e ON p.especialidade_id = e.id
       WHERE c.data_hora BETWEEN ? AND ?
       GROUP BY e.nome
       ORDER BY total DESC
       LIMIT 10`,
      [inicio, fim]
    );

    // Por unidade
    const [porUnidade] = await db.query(
      `SELECT u.nome as unidade, COUNT(*) as total
       FROM consultas c
       JOIN unidades u ON c.unidade_id = u.id
       WHERE c.data_hora BETWEEN ? AND ?
       GROUP BY u.nome`,
      [inicio, fim]
    );

    res.json({
      periodo: { inicio, fim },
      total_atendimentos: total,
      por_status: porStatus.reduce((acc, item) => {
        acc[item.status] = item.total;
        return acc;
      }, {}),
      por_especialidade: porEspecialidade,
      por_unidade: porUnidade
    });

  } catch (erro) {
    console.error('Erro ao gerar relatório:', erro);
    res.status(500).json({ erro: 'Erro ao gerar relatório' });
  }
};

module.exports = {
  relatorioAtendimentos
};
